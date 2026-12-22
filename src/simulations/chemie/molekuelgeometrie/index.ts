import { defineSimulation, drawCard, measureSubText, prefersReducedMotion, roundRect, subText, Surface, TapTarget, withAlpha, type KeyTarget, type Rect } from '../../../sim-core';
import { readAtomColors, type AtomColors, type ChemTheme } from '../../../sim-core/chem';
import type { SurfacePointer } from '../../../sim-core/surface';
import { bondStyle, polyEdges, drawDomainPoint, drawLewis, drawModel, drawWedgeFormula, lewisSlots, project, type ModelOptions, type P2 } from './draw';
import {
  analyse,
  ARRANGEMENT_NAMES,
  atoms3,
  checkTask,
  domainDirections,
  fmtDeg,
  IDEAL_ANGLE,
  isPlanar,
  ligandAngle,
  makeTask,
  maxLone,
  pretty,
  repBondAngle,
  repEnergy,
  repMinAngle,
  repRelax,
  repStart,
  repStep,
  scalePos,
  rotate,
  ROW_IDS,
  ROWS,
  SHAPE_NAMES,
  SPECIES,
  SPECIES_IDS,
  stepText,
  arrangementOf,
  shapeOf,
  axeText,
  type GeoTask,
  type RepState,
  type RowId,
  type Species,
  type SpeciesId,
} from './model';

const L = (de: string, en: string) => ({ de, en });

type Mode = 'modell' | 'schritte' | 'abstossung' | 'vergleich' | 'ueben';
type Line = { text: string; color?: string; bold?: boolean; swatch?: string };
type Hit = { id: string; rect: Rect; label: string };

/** Startdrehung (Bogenmaß) mit vier getrennten Bindungen in der Methan-Ansicht. */
const YAW0 = 0.5;
const PITCH0 = 0;
/** Drehgeschwindigkeit der automatischen Drehung (rad/s) */
const SPIN = 0.45;

export default defineSimulation({
  id: 'molekuelgeometrie',
  animated: true,
  animatedIf: (v) => v.mode === 'modell' || v.mode === 'abstossung' || v.mode === 'vergleich',
  layout: { aspect: 1.55, aspectNarrow: 0.62 },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'modell', label: L('3D-Modell', '3D model') },
        { value: 'schritte', label: L('Schritt für Schritt', 'Step by step') },
        { value: 'abstossung', label: L('Abstoßung', 'Repulsion') },
        { value: 'vergleich', label: L('Vergleich', 'Comparison') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'modell',
    },
    {
      key: 'mol',
      type: 'choice',
      label: L('Teilchen', 'Particle'),
      options: SPECIES_IDS.map((id) => ({ value: id, label: L(`${pretty(SPECIES[id].f)} · ${SPECIES[id].name.de}`, `${pretty(SPECIES[id].f)} · ${SPECIES[id].name.en}`) })),
      default: 'ch4',
      visibleIf: (v) => v.mode === 'modell' || v.mode === 'schritte',
    },
    { key: 'ep', type: 'boolean', label: L('Freie Elektronenpaare zeigen', 'Show lone pairs'), default: true, visibleIf: (v) => v.mode === 'modell' || v.mode === 'vergleich' },
    {
      key: 'dar',
      type: 'choice',
      label: L('Darstellung', 'Representation'),
      options: [
        { value: 'kugel', label: L('Kugel-Stab', 'Ball and stick') },
        { value: 'kalotte', label: L('Kalotten', 'Space-filling') },
      ],
      default: 'kugel',
      visibleIf: (v) => v.mode === 'modell' || v.mode === 'vergleich',
    },
    {
      key: 'pol',
      type: 'boolean',
      label: L('Polyeder zeigen (Tetraeder, Dreieck …)', 'Show polyhedron (tetrahedron, triangle …)'),
      default: false,
      visibleIf: (v) => (v.mode === 'modell' || v.mode === 'vergleich' || v.mode === 'abstossung') && v.dar !== 'kalotte',
    },
    { key: 'wk', type: 'boolean', label: L('Bindungswinkel zeigen', 'Show bond angle'), default: true, visibleIf: (v) => v.mode === 'modell' || v.mode === 'vergleich' },
    { key: 'st', type: 'number', label: L('Schritt', 'Step'), min: 1, max: 4, step: 1, default: 1, visibleIf: (v) => v.mode === 'schritte' },
    { key: 'nb', type: 'number', label: L('Elektronenpaarbereiche', 'Electron domains'), min: 2, max: 6, step: 1, default: 4, visibleIf: (v) => v.mode === 'abstossung' },
    {
      key: 'ne',
      type: 'number',
      label: L('davon freie Elektronenpaare', 'of which lone pairs'),
      min: 0,
      max: 3,
      step: 1,
      default: 0,
      help: L('Bei 5 und 6 Bereichen (Ausblick) nur ohne freie Paare.', 'With 5 and 6 domains (outlook) only without lone pairs.'),
      visibleIf: (v) => v.mode === 'abstossung',
    },
    {
      key: 'reihe',
      type: 'choice',
      label: L('Reihe', 'Series'),
      options: ROW_IDS.map((id) => ({ value: id, label: ROWS[id].name })),
      default: 'cnh',
      visibleIf: (v) => v.mode === 'vergleich',
    },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 12, placeholder: L('Zahl oder Nummer', 'number'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  actions: [
    { id: 'view', label: L('Ansicht zurückdrehen', 'Reset rotation'), visibleIf: (v) => v.mode === 'modell' || v.mode === 'vergleich' || v.mode === 'abstossung' },
    { id: 'shuffle', label: L('Neu verteilen', 'Scatter again'), primary: true, visibleIf: (v) => v.mode === 'abstossung' },
    { id: 'relax', label: L('Endlage zeigen', 'Show final arrangement'), visibleIf: (v) => v.mode === 'abstossung' },
    { id: 'back', label: L('Zurück', 'Back'), visibleIf: (v) => v.mode === 'schritte' },
    { id: 'fwd', label: L('Weiter', 'Next'), primary: true, visibleIf: (v) => v.mode === 'schritte' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'next', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v: { readonly mode?: unknown }) =>
    v.mode === 'modell'
      ? L('Ziehe am Modell, um es zu drehen. Abspielen dreht es von selbst.', 'Drag the model to rotate it. Play rotates it by itself.')
      : v.mode === 'schritte'
        ? L('Von der Valenzstrichformel zur Molekülgestalt in vier Schritten.', 'From the Lewis formula to the molecular shape in four steps.')
        : v.mode === 'abstossung'
          ? L('Abspielen: Die Bereiche stoßen sich ab, bis sie möglichst weit auseinander sind.', 'Play: the domains repel each other until they are as far apart as possible.')
          : v.mode === 'vergleich'
            ? L('Alle drei Modelle drehen sich gemeinsam. Ziehe an einem davon.', 'All three models rotate together. Drag one of them.')
            : L('Gib die Zahl bzw. die Nummer der richtigen Antwort ein.', 'Enter the number or the number of the right answer.'),
  readouts: [
    { key: 'axe', label: L('Kurzform', 'Short form') },
    { key: 'ber', label: L('Bereiche (bindend + frei)', 'Domains (bonding + lone)') },
    { key: 'anord', label: L('Grundanordnung', 'Basic arrangement') },
    { key: 'gest', label: L('Molekülgestalt', 'Molecular shape') },
    { key: 'wink', label: L('Bindungswinkel', 'Bond angle') },
    { key: 'wmess', label: L('Winkel zwischen Bindungen', 'Angle between bonds') },
    { key: 'energ', label: L('Abstoßung (relativ)', 'Repulsion (relative)') },
    { key: 'step', label: L('Schritt', 'Step') },
    { key: 'score', label: L('Punkte', 'Score') },
  ],
  presets: [
    { id: 'methan', label: L('Methan: tetraedrisch', 'Methane: tetrahedral'), values: { mode: 'modell', mol: 'ch4', ep: true, wk: true } },
    { id: 'ammoniak', label: L('Ammoniak: trigonal-pyramidal', 'Ammonia: trigonal pyramidal'), values: { mode: 'modell', mol: 'nh3', ep: true, wk: true } },
    { id: 'wasser', label: L('Wasser: gewinkelt', 'Water: bent'), values: { mode: 'modell', mol: 'h2o', ep: true, wk: true } },
    { id: 'wasserohne', label: L('Wasser ohne Elektronenpaare', 'Water without lone pairs'), values: { mode: 'modell', mol: 'h2o', ep: false, wk: true } },
    { id: 'co2', label: L('Kohlenstoffdioxid: linear', 'Carbon dioxide: linear'), values: { mode: 'modell', mol: 'co2', ep: true, wk: true } },
    { id: 'bf3', label: L('Bortrifluorid: trigonal-planar', 'Boron trifluoride: trigonal planar'), values: { mode: 'modell', mol: 'bf3', ep: true, wk: true } },
    { id: 'methanal', label: L('Methanal: Doppelbindung', 'Methanal: double bond'), values: { mode: 'modell', mol: 'ch2o', ep: true, wk: true } },
    { id: 'schritte', label: L('Schritte: Ammoniak', 'Steps: ammonia'), values: { mode: 'schritte', mol: 'nh3', st: 1 } },
    { id: 'vier', label: L('Abstoßung: vier Bereiche', 'Repulsion: four domains'), values: { mode: 'abstossung', nb: 4, ne: 0 } },
    { id: 'wasserab', label: L('Abstoßung: 2 Bindungen + 2 freie Paare', 'Repulsion: 2 bonds + 2 lone pairs'), values: { mode: 'abstossung', nb: 4, ne: 2 } },
    { id: 'reihe', label: L('Vergleich: CH₄, NH₃, H₂O', 'Comparison: CH₄, NH₃, H₂O'), values: { mode: 'vergleich', reihe: 'cnh', ep: true, wk: true } },
    { id: 'grenze', label: L('Vergleich: H₂O und H₂S', 'Comparison: H₂O and H₂S'), values: { mode: 'vergleich', reihe: 'grenze', ep: true, wk: true } },
    { id: 'ueben', label: L('Üben', 'Practice'), values: { mode: 'ueben', qn: 1, qa: '' } },
  ],
  strings: {
    de: {
      canvas: 'Molekülgeometrie nach dem EPA-Modell',
      canvasModel: 'Drehbares Kugel-Stab-Modell mit freien Elektronenpaaren, Bindungswinkel und Keilstrichformel',
      canvasSteps: 'Vier Schritte von der Valenzstrichformel zur Molekülgestalt',
      canvasRep: 'Elektronenpaarbereiche auf einer Kugel, die sich gegenseitig abstoßen, mit Winkel und Energieverlauf',
      canvasCmp: 'Drei Moleküle nebeneinander mit Gestalt und Bindungswinkel',
      canvasQuiz: 'Übungsaufgabe zur Molekülgeometrie',
    },
    en: {
      canvas: 'Molecular geometry with the VSEPR model',
      canvasModel: 'Rotatable ball-and-stick model with lone pairs, bond angle and wedge-dash formula',
      canvasSteps: 'Four steps from the Lewis formula to the molecular shape',
      canvasRep: 'Electron domains on a sphere repelling each other, with angle and energy curve',
      canvasCmp: 'Three molecules side by side with shape and bond angle',
      canvasQuiz: 'Practice task on molecular geometry',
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
    const mol = (): Species => SPECIES[p.mol as SpeciesId];
    const wideOf = (w: number, h: number) => w >= 600 && w / h >= 1.1;
    const deg = (x: number) => fmtDeg(x, lang());

    let yaw = YAW0;
    let pitch = PITCH0;
    let hits: Hit[] = [];
    /** Bereiche, in denen Ziehen dreht */
    let dragAreas: Rect[] = [];
    let time = 0;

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

    const idx = (text: string) => text.replace(/_(\d+)/g, '_{$1}').replace(/\^\+/g, '⁺');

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
    function card(r: Rect, title: string, lines: Line[], accent?: string): number {
      const g = surface.g;
      const t = th();
      const pad = 12;
      const font = `500 12px ${t.font}`;
      const groups: (Line & { indent: boolean })[][] = [];
      for (const ln of lines) {
        const maxW = r.w - 2 * pad - (ln.swatch ? 16 : 0);
        const parts = splitLines(ln.text, maxW, font);
        groups.push(parts.map((part, i) => ({ ...ln, text: part, swatch: i === 0 ? ln.swatch : undefined, indent: !!ln.swatch })));
      }
      // Passt nicht alles, entfallen ganze Zeilen von hinten statt halber Sätze
      const fits = Math.floor((r.h - 36) / 17);
      while (groups.length > 1 && groups.reduce((n, gr) => n + gr.length, 0) > fits) groups.pop();
      const rows = groups.flat();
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

    const modelOpts = (cx: number, cy: number, u: number, extra: Partial<ModelOptions> = {}): ModelOptions => ({
      cx,
      cy,
      u,
      yaw,
      pitch,
      colors: colors(),
      theme: th(),
      lonePairs: !!p.ep,
      angle: !!p.wk,
      cloud: th().series[4]!,
      arc: th().series[1]!,
      font: th().font,
      spacefill: p.dar === 'kalotte',
      polyhedron: !!p.pol,
      edge: withAlpha(th().series[0]!, 0.75),
      ...extra,
    });

    /** Größte Ausdehnung eines Teilchens (Modelleinheiten), um es einzupassen */
    function extentOf(s: Species): number {
      let m = 0.5;
      for (const a of atoms3(s)) m = Math.max(m, Math.hypot(...a.pos));
      return m + 0.35;
    }

    /** Kleine Dreh-Knöpfe (für Tastatur und ohne Ziehen) */
    function rotButtons(r: Rect): void {
      const g = surface.g;
      const t = th();
      const size = 26;
      const defs: [string, string, string][] = [
        ['rot:l', '⟲', tx('Nach links drehen', 'Rotate left')],
        ['rot:r', '⟳', tx('Nach rechts drehen', 'Rotate right')],
        ['rot:u', '↑', tx('Nach oben kippen', 'Tilt up')],
        ['rot:d', '↓', tx('Nach unten kippen', 'Tilt down')],
      ];
      defs.forEach(([id, sym, name], i) => {
        const x = r.x + r.w - (defs.length - i) * (size + 4) - 4;
        const y = r.y + r.h - size - 6;
        g.save();
        g.fillStyle = withAlpha(t.series[0]!, t.dark ? 0.25 : 0.1);
        g.strokeStyle = withAlpha(t.series[0]!, 0.6);
        roundRect(g, x, y, size, size, 6);
        g.fill();
        g.stroke();
        g.restore();
        label(sym, x + size / 2, y + size / 2 + 5, { align: 'center', size: 15, color: t.series[0], weight: 700 });
        hits.push({ id, rect: { x, y, w: size, h: size }, label: name });
      });
    }

    /* -------------------------------------------------------------- */
    /* Ansicht: 3D-Modell                                              */
    /* -------------------------------------------------------------- */

    function drawModelView(W: number, H: number): void {
      const g = surface.g;
      const t = th();
      const s = mol();
      const a = analyse(s);
      const wide = wideOf(W, H);
      hits = [];
      const area: Rect = wide ? { x: 8, y: 8, w: W * 0.6, h: H - 16 } : { x: 8, y: 8, w: W - 16, h: H * 0.5 };
      dragAreas = [area];
      g.save();
      g.fillStyle = withAlpha(t.text, t.dark ? 0.04 : 0.025);
      roundRect(g, area.x, area.y, area.w, area.h, 12);
      g.fill();
      g.restore();
      formula(s.f, area.x + 14, area.y + 30, { size: 22 });
      label(s.name[lang()], area.x + 14, area.y + 50, { size: 12.5 });
      const u = (Math.min(area.w, area.h) / (2 * extentOf(s))) * 0.9;
      const ang = ligandAngle(s);
      drawModel(g, s, modelOpts(area.x + area.w / 2, area.y + area.h / 2 + 10, u, { angleText: s.angle !== null && ang !== null ? deg(s.angle) : undefined }));
      rotButtons(area);
      // rechte Spalte
      const col: Rect = wide ? { x: area.x + area.w + 12, y: 8, w: W - area.w - 28, h: H - 16 } : { x: 8, y: area.y + area.h + 8, w: W - 16, h: H - area.h - 24 };
      const wedgeH = wide ? Math.min(190, col.h * 0.42) : Math.min(180, col.h * 0.45);
      const wr: Rect = { x: col.x, y: col.y, w: col.w, h: wedgeH };
      drawCard(g, wr, t, t.series[0]);
      label(tx('Keilstrichformel', 'Wedge-dash formula'), wr.x + 12, wr.y + 20, { size: 12.5, color: t.text, weight: 700 });
      const uw = (Math.min(wr.w, wr.h - 30) / (2 * extentOf(s))) * 0.95;
      drawWedgeFormula(g, s, { cx: wr.x + wr.w / 2, cy: wr.y + 24 + (wr.h - 24) / 2, u: uw, yaw, pitch, theme: t, colors: colors(), font: t.font, lonePairs: !!p.ep, colored: false });
      label(tx('Keil: nach vorn · gestrichelt: nach hinten', 'Wedge: towards you · hashed: away'), wr.x + wr.w - 10, wr.y + wr.h - 8, { size: 11, align: 'right', weight: 500 });
      const lines: Line[] = [
        { text: `${a.axe}: ${a.x} ${tx('bindende Bereiche', 'bonding domains')} + ${a.e} ${tx('freie Paare', 'lone pairs')} = ${a.domains}` },
        { text: `${tx('Grundanordnung', 'Basic arrangement')}: ${ARRANGEMENT_NAMES[a.arrangement][lang()]} (${deg(IDEAL_ANGLE[a.arrangement])})`, swatch: t.series[4] },
        { text: `${tx('Gestalt', 'Shape')}: ${SHAPE_NAMES[a.shape][lang()]}`, bold: true, swatch: t.series[0] },
        {
          text:
            s.angle === null
              ? tx('Kein Bindungswinkel (nur ein Ligand).', 'No bond angle (only one ligand).')
              : `${tx('Bindungswinkel', 'Bond angle')}: ${deg(s.angle)}${Math.abs(s.angle - IDEAL_ANGLE[a.arrangement]) > 0.6 ? ` (${tx('ideal', 'ideal')} ${deg(IDEAL_ANGLE[a.arrangement])})` : ''}`,
          swatch: t.series[1],
        },
        {
          text: isPlanar(s) ? tx('Alle Atome liegen in einer Ebene.', 'All atoms lie in one plane.') : tx('Die Atome liegen nicht in einer Ebene.', 'The atoms do not lie in one plane.'),
          color: t.muted,
        },
      ];
      if (p.dar === 'kalotte')
        lines.push({
          text: tx(
            'Kalottenmodell: Kugeln etwa so groß wie die Atome selbst – Bindungen und freie Paare sind nicht zu sehen.',
            'Space-filling model: spheres roughly as large as the atoms – bonds and lone pairs are not visible.',
          ),
          color: t.muted,
        });
      else if (p.pol && a.x >= 3)
        lines.push({
          text: tx(
            `Polyeder der Liganden: ${a.x === 4 ? 'Tetraeder' : 'Dreieck'}${a.e ? ' – das Zentralatom liegt außerhalb der Fläche, darum Pyramide' : ''}.`,
            `Polyhedron of the ligands: ${a.x === 4 ? 'tetrahedron' : 'triangle'}${a.e ? ' – the central atom lies outside the face, hence a pyramid' : ''}.`,
          ),
          color: t.muted,
        });
      if (s.note) lines.push({ text: s.note[lang()], color: t.muted });
      card({ x: col.x, y: wr.y + wr.h + 8, w: col.w, h: col.y + col.h - wr.y - wr.h - 8 }, tx('EPA-Modell', 'VSEPR model'), lines, t.series[4]);
    }

    /* -------------------------------------------------------------- */
    /* Ansicht: Schritt für Schritt                                    */
    /* -------------------------------------------------------------- */

    function drawStepsView(W: number, H: number): void {
      const g = surface.g;
      const t = th();
      const s = mol();
      const a = analyse(s);
      const st = Math.max(1, Math.min(4, Math.round(p.st)));
      const narrow = W < 600;
      hits = [];
      dragAreas = [];
      const names = [tx('1 Valenzstrichformel', '1 Lewis formula'), tx('2 Bereiche zählen', '2 Count domains'), tx('3 Grundanordnung', '3 Arrangement'), tx('4 Gestalt', '4 Shape')];
      const tabW = (W - 24) / 4;
      names.forEach((nm, i) => {
        const x = 12 + i * tabW;
        const on = i + 1 === st;
        g.save();
        g.fillStyle = on ? withAlpha(t.series[0]!, t.dark ? 0.4 : 0.16) : i + 1 < st ? withAlpha(t.series[2]!, t.dark ? 0.25 : 0.1) : withAlpha(t.muted, 0.08);
        roundRect(g, x + 2, 8, tabW - 4, 30, 8);
        g.fill();
        g.restore();
        const short = narrow ? nm.split(' ')[0]! : nm;
        label(short, x + tabW / 2, 28, { align: 'center', size: 11.5, weight: on ? 800 : 600, color: on ? t.series[0] : t.text });
        hits.push({ id: `st:${i + 1}`, rect: { x: x + 2, y: 8, w: tabW - 4, h: 30 }, label: nm });
      });
      const top = 48;
      const pic: Rect = narrow ? { x: 8, y: top, w: W - 16, h: (H - top) * 0.5 } : { x: 8, y: top, w: W * 0.55, h: H - top - 8 };
      const txt: Rect = narrow ? { x: 8, y: pic.y + pic.h + 8, w: W - 16, h: H - pic.y - pic.h - 16 } : { x: pic.x + pic.w + 12, y: top, w: W - pic.w - 28, h: H - top - 8 };
      g.save();
      g.fillStyle = withAlpha(t.text, t.dark ? 0.04 : 0.025);
      roundRect(g, pic.x, pic.y, pic.w, pic.h, 12);
      g.fill();
      g.restore();
      formula(s.f, pic.x + 14, pic.y + 28, { size: 20 });
      const cx = pic.x + pic.w / 2;
      const cy = pic.y + pic.h / 2 + 12;
      if (st === 1 || st === 2) {
        const bond = Math.min(pic.w, pic.h) * 0.27;
        drawLewis(g, s, { cx, cy, bond, theme: t, font: t.font, centerLpColor: st === 2 ? t.series[1] : t.text });
        if (st === 2) {
          // Bereiche markieren: Bindungen grün, freie Paare rot, nummeriert
          const slots = lewisSlots(s.ligands.length + s.lp);
          slots.forEach((d, i) => {
            const isLig = i < s.ligands.length;
            const r = (d * Math.PI) / 180;
            const dist = isLig ? bond * 0.5 : bond * 0.42;
            const x = cx + Math.cos(r) * dist;
            const y = cy + Math.sin(r) * dist;
            const col = isLig ? t.series[2]! : t.series[1]!;
            g.save();
            g.strokeStyle = col;
            g.lineWidth = 2;
            g.setLineDash([4, 3]);
            g.beginPath();
            g.ellipse(x, y, isLig ? bond * 0.32 : bond * 0.22, bond * 0.2, r, 0, Math.PI * 2);
            g.stroke();
            g.restore();
            const nx = x + Math.cos(r + Math.PI / 2) * bond * 0.32;
            const ny = y + Math.sin(r + Math.PI / 2) * bond * 0.32;
            g.save();
            g.fillStyle = col;
            g.beginPath();
            g.arc(nx, ny, 10, 0, Math.PI * 2);
            g.fill();
            g.restore();
            label(String(i + 1), nx, ny + 4.5, { align: 'center', size: 12, color: '#ffffff', weight: 800 });
          });
        }
      } else {
        const u = (Math.min(pic.w, pic.h) / (2 * extentOf(s))) * 0.85;
        dragAreas = [pic];
        if (st === 3) {
          // Grundanordnung: alle Bereiche gleich als Richtungen, Atome noch ohne Gestalt
          const o = modelOpts(cx, cy, u, { lonePairs: true, angle: false, spacefill: false });
          const c = project([0, 0, 0], o);
          const dirs = domainDirections(s)
            .map((d) => ({ d, q: project(d.dir, o) }))
            .sort((x, y) => x.q.z - y.q.z);
          for (const { d, q } of dirs) drawDomainPoint(g, c, q, d.ligand < 0, o, t.series[2]!);
          drawModelCenter(c, s.center, u);
        } else {
          drawModel(
            g,
            s,
            modelOpts(cx, cy, u, {
              spacefill: false,
              polyhedron: false,
              lonePairs: true,
              angle: s.angle !== null,
              cloud: withAlpha(t.series[4]!, 0.5),
              angleText: s.angle !== null ? deg(s.angle) : undefined,
            }),
          );
        }
        rotButtons(pic);
      }
      const lines: Line[] = stepText(s, st).map((l, i) => ({ text: l[lang()], bold: i === stepText(s, st).length - 1 }));
      if (st === 2)
        lines.push({
          text: tx(
            `Vergleich: In den Bindungen stecken ${a.pairs - a.e} Elektronenpaare – gezählt werden aber Bereiche.`,
            `Compare: the bonds contain ${a.pairs - a.e} electron pairs – but domains are counted.`,
          ),
          color: t.muted,
        });
      if (st === 3) lines.push({ text: tx('Grün: bindende Bereiche, Wolken: freie Paare.', 'Green: bonding domains, clouds: lone pairs.'), color: t.muted });
      if (st === 4 && s.note) lines.push({ text: s.note[lang()], color: t.muted });
      card(
        txt,
        [
          tx('Schritt 1: Valenzstrichformel', 'Step 1: Lewis formula'),
          tx('Schritt 2: Bereiche zählen', 'Step 2: count domains'),
          tx('Schritt 3: Grundanordnung', 'Step 3: basic arrangement'),
          tx('Schritt 4: Molekülgestalt', 'Step 4: molecular shape'),
        ][st - 1]!,
        lines,
        st === 4 ? t.series[2] : t.series[0],
      );
    }

    function drawModelCenter(c: P2, el: string, u: number): void {
      const t = th();
      const g = surface.g;
      g.save();
      g.fillStyle = t.bg;
      g.strokeStyle = t.text;
      g.lineWidth = 2;
      g.beginPath();
      g.arc(c.x, c.y, u * 0.2, 0, Math.PI * 2);
      g.fill();
      g.stroke();
      g.restore();
      label(el, c.x, c.y + 5, { align: 'center', size: Math.max(12, u * 0.18), color: t.text, weight: 800 });
    }

    /* -------------------------------------------------------------- */
    /* Ansicht: Abstoßung                                              */
    /* -------------------------------------------------------------- */

    let rep: RepState = repStart(4, 0, 1);
    let seed = 1;
    const repN = () => Math.round(p.nb);
    const repE = () => Math.max(0, Math.min(maxLone(repN()), Math.round(p.ne)));
    const resetRep = () => {
      rep = repStart(repN(), repE(), seed);
    };

    function drawRepView(W: number, H: number): void {
      const g = surface.g;
      const t = th();
      const wide = wideOf(W, H);
      hits = [];
      const area: Rect = wide ? { x: 8, y: 8, w: W * 0.56, h: H - 16 } : { x: 8, y: 8, w: W - 16, h: H * 0.5 };
      dragAreas = [area];
      g.save();
      g.fillStyle = withAlpha(t.text, t.dark ? 0.04 : 0.025);
      roundRect(g, area.x, area.y, area.w, area.h, 12);
      g.fill();
      g.restore();
      const n = repN();
      const e = repE();
      label(`${n} ${tx('Bereiche', 'domains')} · ${n - e} ${tx('bindend', 'bonding')} · ${e} ${tx('frei', 'lone')}${n >= 5 ? tx(' · Ausblick', ' · outlook') : ''}`, area.x + 14, area.y + 24, {
        size: 13,
        color: t.text,
        weight: 700,
      });
      const R = Math.min(area.w, area.h) * 0.36;
      const cx = area.x + area.w / 2;
      const cy = area.y + area.h / 2 + 12;
      // Kugel als Kreis mit Äquator
      g.save();
      g.strokeStyle = withAlpha(t.muted, 0.35);
      g.lineWidth = 1.2;
      g.beginPath();
      g.arc(cx, cy, R, 0, Math.PI * 2);
      g.stroke();
      g.setLineDash([4, 4]);
      g.beginPath();
      for (let k = 0; k <= 48; k++) {
        const a = (k / 48) * Math.PI * 2;
        const q = project([Math.cos(a), 0, Math.sin(a)], { cx, cy, u: R, yaw, pitch });
        if (k) g.lineTo(q.x, q.y);
        else g.moveTo(q.x, q.y);
      }
      g.stroke();
      g.restore();
      const o = modelOpts(cx, cy, R, { lonePairs: true, angle: false, spacefill: false });
      const c: P2 = { x: cx, y: cy, z: 0 };
      const order = rep.p.map((v, i) => ({ i, q: project(v, o) })).sort((a, b) => a.q.z - b.q.z);
      const back = order.filter((x) => x.q.z < 0);
      const front = order.filter((x) => x.q.z >= 0);
      // Polyeder zwischen den bindenden Bereichen
      if (p.pol) {
        const bi = rep.p.map((_, i) => i).filter((i) => !rep.lone[i]);
        const pq = rep.p.map((v) => project(v, o));
        g.save();
        g.strokeStyle = withAlpha(t.series[0]!, 0.75);
        g.lineWidth = 1.6;
        g.setLineDash([6, 4]);
        for (const [a, b] of polyEdges(bi.map((i) => rep.p[i]!))) {
          g.beginPath();
          g.moveTo(pq[bi[a]!]!.x, pq[bi[a]!]!.y);
          g.lineTo(pq[bi[b]!]!.x, pq[bi[b]!]!.y);
          g.stroke();
        }
        g.restore();
      }
      for (const { i, q } of back) drawDomainPoint(g, c, q, rep.lone[i]!, o, t.series[2]!);
      drawModelCenter(c, 'A', R * 0.9);
      for (const { i, q } of front) drawDomainPoint(g, c, q, rep.lone[i]!, o, t.series[2]!);
      rotButtons(area);
      // rechts: Werte und Energie
      const col: Rect = wide ? { x: area.x + area.w + 12, y: 8, w: W - area.w - 28, h: H - 16 } : { x: 8, y: area.y + area.h + 8, w: W - 16, h: H - area.h - 24 };
      const bAng = repBondAngle(rep);
      const minAng = repMinAngle(rep);
      const arr = arrangementOf(n);
      const lines: Line[] = [
        { text: `${tx('Kleinster Winkel zwischen Bindungen', 'Smallest angle between bonds')}: ${bAng === null ? '–' : deg(bAng)}`, bold: true, swatch: t.series[2] },
        { text: `${tx('Kleinster Winkel überhaupt', 'Smallest angle overall')}: ${deg(minAng)}`, swatch: t.series[4] },
        {
          text: `${tx('Erwartet', 'Expected')}: ${ARRANGEMENT_NAMES[arr][lang()]} (${deg(IDEAL_ANGLE[arr])}) · ${tx('Gestalt', 'shape')} ${SHAPE_NAMES[shapeOf(n - e, e)][lang()]} (${axeText(n - e, e)})`,
        },
        {
          text: e
            ? tx('Freie Paare brauchen mehr Platz: Die Bindungen rücken enger zusammen.', 'Lone pairs need more room: the bonds move closer together.')
            : tx('Alle Bereiche gleich: Sie verteilen sich so gleichmäßig wie möglich.', 'All domains equal: they spread out as evenly as possible.'),
          color: t.muted,
        },
      ];
      const bottom = card({ x: col.x, y: col.y, w: col.w, h: Math.min(170, col.h * 0.55) }, tx('Abstoßung', 'Repulsion'), lines, t.series[2]);
      const pr: Rect = { x: col.x, y: bottom + 8, w: col.w, h: col.y + col.h - bottom - 8 };
      if (pr.h >= 90) energyPlot(pr);
    }

    function energyPlot(r: Rect): void {
      const g = surface.g;
      const t = th();
      drawCard(g, r, t, t.series[4]);
      label(tx('Abstoßungsenergie (relativ)', 'Repulsion energy (relative)'), r.x + 12, r.y + 18, { size: 12, color: t.text, weight: 700 });
      const pl: Rect = { x: r.x + 14, y: r.y + 28, w: r.w - 28, h: r.h - 48 };
      const es = rep.energy;
      const lo = Math.min(...es);
      const hi = Math.max(...es);
      const span = Math.max(1e-6, hi - lo);
      g.save();
      g.strokeStyle = withAlpha(t.axis, 0.6);
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(pl.x, pl.y);
      g.lineTo(pl.x, pl.y + pl.h);
      g.lineTo(pl.x + pl.w, pl.y + pl.h);
      g.stroke();
      g.strokeStyle = t.series[4]!;
      g.lineWidth = 2;
      if (es.length === 1) {
        g.fillStyle = t.series[4]!;
        g.beginPath();
        g.arc(pl.x, pl.y + pl.h / 2, 4, 0, Math.PI * 2);
        g.fill();
        label(tx('Startwert', 'Initial value'), pl.x + 8, pl.y + pl.h / 2 - 8, { size: 12, color: t.muted });
      }
      g.beginPath();
      es.forEach((v, i) => {
        const x = pl.x + (i / Math.max(1, es.length - 1)) * pl.w;
        const y = pl.y + pl.h - ((v - lo) / span) * pl.h * 0.9 - pl.h * 0.05;
        if (i) g.lineTo(x, y);
        else g.moveTo(x, y);
      });
      g.stroke();
      g.restore();
      label(tx('Zeit →', 'time →'), pl.x + pl.w, pl.y + pl.h + 14, { size: 11, align: 'right', weight: 500 });
    }

    /* -------------------------------------------------------------- */
    /* Ansicht: Vergleich                                              */
    /* -------------------------------------------------------------- */

    function drawCompareView(W: number, H: number): void {
      const g = surface.g;
      const t = th();
      const row = ROWS[p.reihe as RowId];
      const narrow = W < 600;
      hits = [];
      dragAreas = [];
      const n = row.items.length;
      const infoH = narrow ? 110 : 90;
      const scaleH = 66;
      const panelsH = H - infoH - scaleH - 30;
      const ph = narrow ? panelsH / n - 6 : panelsH;
      const pw = narrow ? W - 16 : (W - 16 - (n - 1) * 8) / n;
      row.items.forEach((id, i) => {
        const s = SPECIES[id];
        const a = analyse(s);
        const r: Rect = narrow ? { x: 8, y: 8 + i * (ph + 6), w: pw, h: ph } : { x: 8 + i * (pw + 8), y: 8, w: pw, h: ph };
        dragAreas.push(r);
        drawCard(g, r, t, i === 0 ? t.series[0] : i === 1 ? t.series[4] : t.series[2]);
        formula(s.f, r.x + 12, r.y + 26, { size: 18 });
        label(a.axe, r.x + r.w - 12, r.y + 24, { size: 13, color: t.text, align: 'right', weight: 700 });
        const textH = narrow ? 18 : 40;
        const box: Rect = narrow ? { x: r.x + r.w * 0.3, y: r.y + 4, w: r.w * 0.45, h: r.h - 8 } : { x: r.x, y: r.y + 34, w: r.w, h: r.h - 34 - textH };
        const u = (Math.min(box.w, box.h) / (2 * extentOf(s))) * 0.95;
        drawModel(g, s, modelOpts(box.x + box.w / 2, box.y + box.h / 2, u, { angleText: s.angle !== null ? deg(s.angle) : undefined }));
        const sh = SHAPE_NAMES[a.shape][lang()];
        if (narrow) {
          label(sh, r.x + 12, r.y + 46, { size: 12, color: t.text, weight: 600 });
          label(s.angle === null ? '–' : deg(s.angle), r.x + 12, r.y + 64, { size: 13, color: t.series[1], weight: 800 });
        } else {
          label(sh, r.x + r.w / 2, r.y + r.h - 22, { size: 12.5, color: t.text, align: 'center', weight: 700 });
          label(`${a.x} + ${a.e} ${tx('Bereiche', 'domains')} · ${s.angle === null ? '–' : deg(s.angle)}`, r.x + r.w / 2, r.y + r.h - 6, { size: 11.5, align: 'center', weight: 500 });
        }
      });
      angleScale({ x: 8, y: H - infoH - scaleH - 14, w: W - 16, h: scaleH }, row.items);
      card({ x: 8, y: H - infoH - 8, w: W - 16, h: infoH }, row.name[lang()], [{ text: row.lesson[lang()] }], t.series[4]);
    }

    /** Winkelskala: Ideal- und Messwerte aller Teilchen der Reihe nebeneinander */
    function angleScale(r: Rect, items: readonly SpeciesId[]): void {
      const g = surface.g;
      const t = th();
      const colors = [t.series[0], t.series[4], t.series[2]];
      drawCard(g, r, t);
      const x0 = r.x + 16;
      const x1 = r.x + r.w - 16;
      const yA = r.y + r.h - 18;
      g.strokeStyle = t.axis;
      g.lineWidth = 1.2;
      g.beginPath();
      g.moveTo(x0, yA);
      g.lineTo(x1, yA);
      g.stroke();
      for (const a of [90, 105, 120, 135, 150, 165, 180]) {
        const x = x0 + scalePos(a) * (x1 - x0);
        g.beginPath();
        g.moveTo(x, yA - 3);
        g.lineTo(x, yA + 3);
        g.stroke();
        label(deg(a), x, yA + 13, { size: 11, align: 'center', color: t.muted });
      }
      // Idealwinkel als gestrichelte Marken
      g.setLineDash([3, 3]);
      const ideals = new Set(items.map((id) => IDEAL_ANGLE[analyse(SPECIES[id]).arrangement]));
      for (const a of ideals) {
        const x = x0 + scalePos(a) * (x1 - x0);
        g.beginPath();
        g.moveTo(x, r.y + 8);
        g.lineTo(x, yA);
        g.stroke();
      }
      g.setLineDash([]);
      // Messwerte als Punkte mit Formel; nach Winkel sortiert, dicht liegende Beschriftungen gestaffelt
      const marks = items
        .map((id, i) => ({ s: SPECIES[id], c: colors[i % 3]! }))
        .filter((m) => m.s.angle !== null)
        .sort((m1, m2) => (m1.s.angle ?? 0) - (m2.s.angle ?? 0));
      // Beschriftungen in einer Reihe über der Achse, nebeneinander geschoben,
      // mit Hinweislinie zum Punkt (dicht liegende Winkel überdecken sich sonst)
      g.font = `700 11.5px ${t.font}`;
      const labs = marks.map((m) => ({ m, x: x0 + scalePos(m.s.angle ?? 0) * (x1 - x0), w: g.measureText(m.s.f).width + 2, lx: 0 }));
      labs.forEach((l, k) => {
        l.lx = k === 0 ? l.x : Math.max(l.x, labs[k - 1]!.lx + labs[k - 1]!.w / 2 + l.w / 2 + 8);
      });
      const shift = labs.length ? labs.reduce((a, l) => a + (l.lx - l.x), 0) / labs.length : 0;
      const minShift = labs.length ? labs[0]!.lx - labs[0]!.w / 2 - x0 : 0;
      for (const l of labs) l.lx -= Math.min(shift, Math.max(0, minShift));
      const yL = yA - 22;
      for (const l of labs) {
        g.fillStyle = l.m.c;
        g.beginPath();
        g.arc(l.x, yA, 4.5, 0, Math.PI * 2);
        g.fill();
        g.strokeStyle = withAlpha(l.m.c, 0.6);
        g.lineWidth = 1;
        g.beginPath();
        g.moveTo(l.x, yA - 5);
        g.lineTo(l.lx, yL + 9);
        g.stroke();
        formula(l.m.s.f, l.lx, yL, { size: 11.5, color: l.m.c, weight: 700, align: 'center' });
      }
      label(tx('gestrichelt: idealer Winkel', 'dashed: ideal angle'), r.x + r.w - 10, r.y + 12, { size: 11, align: 'right', color: t.muted });
    }

    /* -------------------------------------------------------------- */
    /* Ansicht: Üben                                                   */
    /* -------------------------------------------------------------- */

    let task: GeoTask = makeTask(1);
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
          if (task.show && H - y - 40 >= 90) {
            const s = SPECIES[task.show];
            const box: Rect = { x: pad, y, w: Math.min(maxW, 300), h: Math.min(H - y - 40, 180) };
            g.save();
            g.fillStyle = withAlpha(t.text, t.dark ? 0.05 : 0.03);
            roundRect(g, box.x, box.y, box.w, box.h, 10);
            g.fill();
            g.restore();
            formula(s.f, box.x + 10, box.y + 20, { size: 15 });
            const u = (Math.min(box.w, box.h) / (2 * extentOf(s))) * 0.9;
            drawModel(
              g,
              s,
              modelOpts(box.x + box.w / 2, box.y + box.h / 2 + 6, u, {
                spacefill: false,
                polyhedron: false,
                lonePairs: true,
                angle: s.angle !== null,
                angleText: s.angle !== null ? deg(s.angle) : undefined,
              }),
            );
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
    /* Drehen, Tippen, Tastatur                                        */
    /* -------------------------------------------------------------- */

    const clampPitch = (x: number) => Math.max(-1.4, Math.min(1.4, x));
    const inRect = (r: Rect, x: number, y: number) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;

    const tap = (id: string) => {
      const [kind, val] = id.split(':') as [string, string];
      if (kind === 'st') ctx.set({ st: Number(val) });
      else if (kind === 'rot') {
        const step = Math.PI / 12;
        if (val === 'l') yaw -= step;
        else if (val === 'r') yaw += step;
        else if (val === 'u') pitch = clampPitch(pitch - step);
        else pitch = clampPitch(pitch + step);
        announceView();
        ctx.requestRender();
      }
    };

    function announceView(): void {
      if (mode() !== 'modell') return;
      const s = mol();
      const styles = atoms3(s)
        .slice(1)
        .map((a) => {
          const r = rotate(a.pos, yaw, pitch);
          return bondStyle(r[2] / (Math.hypot(...a.pos) || 1));
        });
      const front = styles.filter((x) => x === 'wedge').length;
      const backN = styles.filter((x) => x === 'hash').length;
      ctx.announce(tx(`${front} Bindungen nach vorn, ${backN} nach hinten`, `${front} bonds towards you, ${backN} away`));
    }

    new TapTarget(surface, {
      hit: (x, y) => {
        for (const h of hits) if (inRect(h.rect, x, y)) return h.id;
        return null;
      },
      onTap: tap,
    });

    /** Ziehen dreht das Modell */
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
        if (drag) announceView();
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
      for (const k of ['axe', 'ber', 'anord', 'gest', 'wink', 'wmess', 'energ', 'step', 'score']) show(k, null);
      if (m === 'modell' || m === 'schritte') {
        const s = mol();
        const a = analyse(s);
        show('axe', `${pretty(s.f)}: ${a.axe}`);
        show('ber', `${a.x} + ${a.e} = ${a.domains}`);
        show('anord', ARRANGEMENT_NAMES[a.arrangement][lang()]);
        show('gest', SHAPE_NAMES[a.shape][lang()]);
        show('wink', s.angle === null ? '–' : deg(s.angle));
        if (m === 'schritte') show('step', `${Math.round(p.st)} / 4`);
      } else if (m === 'abstossung') {
        const n = repN();
        const e = repE();
        show('axe', axeText(n - e, e));
        show('ber', `${n - e} + ${e} = ${n}`);
        show('anord', ARRANGEMENT_NAMES[arrangementOf(n)][lang()]);
        show('gest', SHAPE_NAMES[shapeOf(n - e, e)][lang()]);
        const b = repBondAngle(rep);
        show('wmess', b === null ? '–' : deg(b));
        show('energ', ctx.fmt.fixed(repEnergy(rep), 3));
      } else if (m === 'vergleich') {
        const row = ROWS[p.reihe as RowId];
        show('wink', row.items.map((id) => `${pretty(SPECIES[id].f)} ${SPECIES[id].angle === null ? '–' : deg(SPECIES[id].angle!)}`).join(' · '));
      } else if (m === 'ueben') show('score', `${score.right} / ${score.all}`);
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
        if (fresh || changed.has('nb') || changed.has('ne')) {
          if (source === 'input' && changed.has('nb') && Math.round(p.ne) > maxLone(Math.round(p.nb))) ctx.set({ ne: maxLone(Math.round(p.nb)) });
          resetRep();
        }
        if (changed.has('mol') && source === 'input') ctx.set({ st: 1 });
        if (fresh) {
          yaw = YAW0;
          pitch = PITCH0;
        }
        const m = mode();
        const key = { modell: 'canvasModel', schritte: 'canvasSteps', abstossung: 'canvasRep', vergleich: 'canvasCmp', ueben: 'canvasQuiz' }[m];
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
        } else if (id === 'shuffle') {
          seed += 1;
          resetRep();
          if (prefersReducedMotion()) repRelax(rep);
          else ctx.clock.play();
        } else if (id === 'relax') {
          repRelax(rep);
          const b = repBondAngle(rep);
          ctx.announce(b === null ? tx('Endlage erreicht.', 'Final arrangement reached.') : tx(`Endlage: ${deg(b)} zwischen den Bindungen.`, `Final arrangement: ${deg(b)} between the bonds.`));
        } else if (id === 'fwd') {
          ctx.set({ st: Math.min(4, Math.round(p.st) + 1) });
          return;
        } else if (id === 'back') {
          ctx.set({ st: Math.max(1, Math.round(p.st) - 1) });
          return;
        }
        updateReadouts();
        ctx.requestRender();
      },
      tick(dt) {
        const d = Math.min(dt, 0.05);
        time += d;
        const m = mode();
        if ((m === 'modell' || m === 'vergleich') && !drag) yaw += SPIN * d;
        else if (m === 'abstossung') {
          repStep(rep);
          updateReadouts();
        } else ctx.clock.pause();
      },
      render() {
        const W = surface.width;
        const H = surface.height;
        surface.begin();
        const m = mode();
        if (m === 'modell') drawModelView(W, H);
        else if (m === 'schritte') drawStepsView(W, H);
        else if (m === 'abstossung') drawRepView(W, H);
        else if (m === 'vergleich') drawCompareView(W, H);
        else drawQuiz(W, H);
        keyTargets();
        void time;
      },
      destroy: () => surface.destroy(),
    };
  },
});
