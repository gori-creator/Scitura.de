import { defineSimulation, drawCard, measureSubText, roundRect, subText, Surface, TaskSheet, TapTarget, withAlpha, type KeyTarget, type Rect } from '../../../sim-core';
import { atomColor, elementByZ, mixColor, readAtomColors, type AtomColors, type ChemTheme } from '../../../sim-core/chem';
import type { SurfacePointer } from '../../../sim-core/surface';
import { axes, drawBoxes, project, Scene, type View } from './draw';
import {
  angularMesh,
  boxOffset,
  carbonBond,
  chargeSup,
  checkBoxes,
  checkTask,
  configText,
  decodeBoxes,
  DIATOMIC_IDS,
  DIATOMICS,
  dot as dot3,
  encodeBoxes,
  groundBoxes,
  HYBRID_ANGLE,
  HYBRID_COUNT,
  HYBRID_NAMES,
  hybridDirections,
  hybridFunction,
  hydrogenEnergy,
  hundBoxes,
  ionCounts,
  LEVELS,
  levelCounts,
  makeTask,
  MO_DEF,
  moElectrons,
  moFilling,
  moOrder,
  moProfile,
  moSummary,
  MOLECULE_IDS,
  MOLECULES,
  mostProbableRadius,
  nextBoxState,
  ORBITAL_IDS,
  ORBITALS,
  OVERLAP_IDS,
  OVERLAPS,
  overlap1s,
  piEnergy,
  piOverlapFactor,
  plainLabel,
  radialNodeCount,
  radialNodes,
  radialProbability,
  radiusFor,
  rMax,
  sampleCloud,
  S_SHARE,
  shortConfig,
  sphereMesh,
  STEP_TITLES,
  stepInfo,
  stepText,
  TOTAL_BOXES,
  unit as unit3,
  unpairedCount,
  valenceBoxes,
  valenceText,
  validCharge,
  Z_MAX,
  BOHR_PM,
  type CloudPoint,
  type DiatomicId,
  type HybridMolecule,
  type Issue,
  type MeshQuad,
  type MoId,
  type MoleculeId,
  type Orbital,
  type OrbitalId,
  type OverlapId,
  type Task,
  type V3,
} from './model';

const L = (de: string, en: string) => ({ de, en });

type Mode = 'orbitale' | 'besetzung' | 'selbst' | 'hybrid' | 'bindung' | 'mo' | 'ueben';
type Line = { text: string; color?: string; bold?: boolean; swatch?: string; size?: number };
type Hit = { id: string; rect: Rect; label: string };

const YAW0 = 0.6;
const PITCH0 = 0.32;
const SPIN = 0.35;
const ANIMATED: Mode[] = ['orbitale', 'hybrid', 'bindung'];

export default defineSimulation({
  id: 'orbitalmodell',
  animated: true,
  animatedIf: (v) => ANIMATED.includes(v.mode as Mode),
  layout: { aspect: 1.55, aspectNarrow: 0.56 },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'orbitale', label: L('Orbitale', 'Orbitals') },
        { value: 'besetzung', label: L('Besetzung', 'Filling') },
        { value: 'selbst', label: L('Selbst besetzen', 'Fill yourself') },
        { value: 'hybrid', label: L('Hybridisierung', 'Hybridisation') },
        { value: 'bindung', label: L('σ und π', 'σ and π') },
        { value: 'mo', label: L('MO-Schema', 'MO diagram') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'orbitale',
    },
    {
      key: 'orb',
      type: 'choice',
      label: L('Orbital', 'Orbital'),
      options: ORBITAL_IDS.map((id) => ({ value: id, label: L(plainLabel(ORBITALS[id]), plainLabel(ORBITALS[id])) })),
      default: '2pz',
      visibleIf: (v) => v.mode === 'orbitale',
    },
    {
      key: 'dar',
      type: 'choice',
      label: L('Darstellung', 'Display'),
      options: [
        { value: 'form', label: L('Orbitalform (Grenzfläche)', 'Orbital shape (boundary surface)') },
        { value: 'wolke', label: L('Punktwolke (Aufenthaltswahrscheinlichkeit)', 'Dot cloud (probability)') },
      ],
      default: 'form',
      visibleIf: (v) => v.mode === 'orbitale',
    },
    { key: 'kn', type: 'boolean', label: L('Knotenebenen zeigen', 'Show nodal planes'), default: true, visibleIf: (v) => v.mode === 'orbitale' },
    {
      key: 'z',
      type: 'number',
      label: L('Ordnungszahl Z', 'Atomic number Z'),
      min: 1,
      max: Z_MAX,
      step: 1,
      default: 8,
      visibleIf: (v) => v.mode === 'besetzung' || v.mode === 'selbst',
    },
    {
      key: 'q',
      type: 'number',
      label: L('Ladung des Teilchens (Ion)', 'Charge of the particle (ion)'),
      min: -3,
      max: 3,
      step: 1,
      default: 0,
      visibleIf: (v) => v.mode === 'besetzung' || v.mode === 'selbst',
    },
    { key: 'bs', type: 'text', label: L('Eingetragene Kästchen', 'Filled boxes'), default: '', maxLength: TOTAL_BOXES, placeholder: L('', ''), visibleIf: () => false },
    {
      key: 'mol',
      type: 'choice',
      label: L('Molekül', 'Molecule'),
      options: MOLECULE_IDS.map((id) => ({ value: id, label: L(`${MOLECULES[id].name.de} (${plain(MOLECULES[id].formula)})`, `${MOLECULES[id].name.en} (${plain(MOLECULES[id].formula)})`) })),
      default: 'ch4',
      visibleIf: (v) => v.mode === 'hybrid',
    },
    { key: 'st', type: 'number', label: L('Schritt', 'Step'), min: 1, max: 4, step: 1, default: 4, visibleIf: (v) => v.mode === 'hybrid' },
    {
      key: 'ov',
      type: 'choice',
      label: L('Überlappung', 'Overlap'),
      options: OVERLAP_IDS.map((id) => ({ value: id, label: OVERLAPS[id].name })),
      default: 'pppi',
      visibleIf: (v) => v.mode === 'bindung',
    },
    {
      key: 'tw',
      type: 'number',
      label: L('Verdrillen um die Bindungsachse (°)', 'Twist about the bond axis (°)'),
      min: 0,
      max: 90,
      step: 1,
      default: 0,
      visibleIf: (v) => v.mode === 'bindung' && (v.ov === 'pppi' || v.ov === 'ethen' || v.ov === 'ppsigma'),
    },
    {
      key: 'dm',
      type: 'choice',
      label: L('Teilchen', 'Particle'),
      options: DIATOMIC_IDS.map((id) => ({ value: id, label: L(plain(DIATOMICS[id].formula), plain(DIATOMICS[id].formula)) })),
      default: 'o2',
      visibleIf: (v) => v.mode === 'mo',
    },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 12, placeholder: L('Zahl oder Nummer', 'number'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  actions: [
    { id: 'eplus', label: L('Nächstes Elektron (+1)', 'Next electron (+1)'), primary: true, visibleIf: (v) => v.mode === 'besetzung' },
    { id: 'eminus', label: L('Ein Elektron zurück', 'One electron back'), visibleIf: (v) => v.mode === 'besetzung' },
    { id: 'bscheck', label: L('Besetzung prüfen', 'Check filling'), primary: true, visibleIf: (v) => v.mode === 'selbst' },
    { id: 'bsclear', label: L('Alle Kästchen leeren', 'Clear all boxes'), visibleIf: (v) => v.mode === 'selbst' },
    { id: 'bssolve', label: L('Lösung zeigen', 'Show solution'), visibleIf: (v) => v.mode === 'selbst' },
    { id: 'stfwd', label: L('Nächster Schritt', 'Next step'), primary: true, visibleIf: (v) => v.mode === 'hybrid' },
    { id: 'stback', label: L('Schritt zurück', 'Step back'), visibleIf: (v) => v.mode === 'hybrid' },
    { id: 'view', label: L('Ansicht zurückdrehen', 'Reset rotation'), visibleIf: (v) => ANIMATED.includes(v.mode as Mode) },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'task', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v: { readonly mode?: unknown }) =>
    v.mode === 'orbitale'
      ? L('Ziehe am Modell, um es zu drehen. Farbe = Vorzeichen der Wellenfunktion.', 'Drag the model to rotate it. Colour = sign of the wave function.')
      : v.mode === 'besetzung'
        ? L('Füge Elektron für Elektron hinzu: Welche Regel gilt gerade?', 'Add one electron at a time: which rule applies?')
        : v.mode === 'selbst'
          ? L('Tippe Kästchen an: leer → ↑ → ↑↓ → ↓ → leer. Dann „Besetzung prüfen“.', 'Tap boxes: empty → ↑ → ↑↓ → ↓ → empty. Then “Check filling”.')
          : v.mode === 'hybrid'
            ? L('Gehe die vier Schritte durch: Grundzustand, Anregung, Hybridisierung, Bindungen.', 'Go through the four steps: ground state, promotion, hybridisation, bonds.')
            : v.mode === 'bindung'
              ? L('Verdrille die Orbitale und beobachte die Überlappung.', 'Twist the orbitals and watch the overlap.')
              : v.mode === 'mo'
                ? L('Wähle ein Teilchen: Besetzung, Bindungsordnung und Magnetismus.', 'Choose a particle: filling, bond order and magnetism.')
                : L('Gib die Zahl bzw. die Nummer der richtigen Antwort ein.', 'Enter the number or the number of the right answer.'),
  readouts: [
    { key: 'typ', label: L('Orbital', 'Orbital') },
    { key: 'knoten', label: L('Knoten (Kugel / Ebene)', 'Nodes (sphere / plane)') },
    { key: 'rmp', label: L('Wahrscheinlichster Abstand', 'Most probable distance') },
    { key: 'conf', label: L('Elektronenkonfiguration', 'Electron configuration') },
    { key: 'kurz', label: L('Kurzform', 'Short form') },
    { key: 'unp', label: L('Ungepaarte Elektronen', 'Unpaired electrons') },
    { key: 'regel', label: L('Regel', 'Rule') },
    { key: 'hyb', label: L('Hybridisierung', 'Hybridisation') },
    { key: 'winkel', label: L('Bindungswinkel', 'Bond angle') },
    { key: 'ueb', label: L('Überlappung (relativ)', 'Overlap (relative)') },
    { key: 'bo', label: L('Bindungsordnung', 'Bond order') },
    { key: 'mag', label: L('Magnetismus', 'Magnetism') },
    { key: 'homo', label: L('HOMO / LUMO', 'HOMO / LUMO') },
    { key: 'score', label: L('Punkte', 'Score') },
  ],
  presets: [
    { id: 's1', label: L('1s-Orbital als Punktwolke', '1s orbital as dot cloud'), values: { mode: 'orbitale', orb: '1s', dar: 'wolke', kn: true } },
    { id: 'p2', label: L('2p-Orbital mit Knotenebene', '2p orbital with nodal plane'), values: { mode: 'orbitale', orb: '2pz', dar: 'form', kn: true } },
    { id: 's2', label: L('2s: Knotenkugel in der Punktwolke', '2s: nodal sphere in the dot cloud'), values: { mode: 'orbitale', orb: '2s', dar: 'wolke', kn: false } },
    { id: 'd3', label: L('3d-Orbital (Kleeblatt)', '3d orbital (cloverleaf)'), values: { mode: 'orbitale', orb: '3dxy', dar: 'form', kn: true } },
    { id: 'stickstoff', label: L('Besetzung: Stickstoff (Hund)', 'Filling: nitrogen (Hund)'), values: { mode: 'besetzung', z: 7, q: 0 } },
    { id: 'eisen', label: L('Besetzung: Eisen', 'Filling: iron'), values: { mode: 'besetzung', z: 26, q: 0 } },
    { id: 'chrom', label: L('Ausnahme: Chrom', 'Exception: chromium'), values: { mode: 'besetzung', z: 24, q: 0 } },
    { id: 'eisen2', label: L('Eisen(II)-Ion: 4s zuerst abgegeben', 'Iron(II) ion: 4s lost first'), values: { mode: 'besetzung', z: 26, q: 2 } },
    { id: 'selbst', label: L('Selbst besetzen: Sauerstoff', 'Fill yourself: oxygen'), values: { mode: 'selbst', z: 8, q: 0, bs: '' } },
    { id: 'methan', label: L('Methan: sp³', 'Methane: sp³'), values: { mode: 'hybrid', mol: 'ch4', st: 1 } },
    { id: 'ethen', label: L('Ethen: sp² und π-Bindung', 'Ethene: sp² and π bond'), values: { mode: 'hybrid', mol: 'c2h4', st: 4 } },
    { id: 'ethin', label: L('Ethin: sp', 'Ethyne: sp'), values: { mode: 'hybrid', mol: 'c2h2', st: 4 } },
    { id: 'verdrillt', label: L('π-Bindung verdrillen', 'Twisting a π bond'), values: { mode: 'bindung', ov: 'ethen', tw: 60 } },
    { id: 'o2', label: L('MO-Schema: O₂ ist paramagnetisch', 'MO diagram: O₂ is paramagnetic'), values: { mode: 'mo', dm: 'o2' } },
    { id: 'n2', label: L('MO-Schema: N₂', 'MO diagram: N₂'), values: { mode: 'mo', dm: 'n2' } },
    { id: 'ueben', label: L('Üben', 'Practice'), values: { mode: 'ueben', qn: 1, qa: '' } },
  ],
  strings: {
    de: {
      canvas: 'Orbitalmodell',
      canvasOrb: 'Drehbares Orbital als Grenzfläche oder Punktwolke mit Achsen und Knotenebenen; daneben die radiale Aufenthaltswahrscheinlichkeit',
      canvasFill: 'Energieniveauschema mit Kästchen und Spin-Pfeilen; daneben Elektronenkonfiguration und die Regel für das letzte Elektron',
      canvasSelf: 'Leeres Energieniveauschema zum Eintragen der Elektronen; Prüfung nach Aufbauprinzip, Pauli-Prinzip und Hundscher Regel',
      canvasHybrid: 'Kästchenschema der Valenzelektronen in vier Schritten und drehbares Bild der Hybridorbitale',
      canvasBond: 'Überlappung von Orbitalen zu σ- und π-Bindungen, drehbar, mit Verdrillung',
      canvasMo: 'MO-Schema eines zweiatomigen Teilchens mit Besetzung, Bindungsordnung, HOMO und LUMO',
      canvasQuiz: 'Übungsaufgabe zum Orbitalmodell',
    },
    en: {
      canvas: 'Orbital model',
      canvasOrb: 'Rotatable orbital as boundary surface or dot cloud with axes and nodal planes; next to it the radial probability',
      canvasFill: 'Energy level diagram with boxes and spin arrows; next to it the electron configuration and the rule for the last electron',
      canvasSelf: 'Empty energy level diagram to enter electrons; checked against the Aufbau principle, the Pauli principle and Hund’s rule',
      canvasHybrid: 'Box diagram of the valence electrons in four steps and rotatable picture of the hybrid orbitals',
      canvasBond: 'Overlap of orbitals forming σ and π bonds, rotatable, with twisting',
      canvasMo: 'MO diagram of a diatomic particle with filling, bond order, HOMO and LUMO',
      canvasQuiz: 'Practice task on the orbital model',
    },
  },

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas'));
    const sheet = new TaskSheet(ctx, surface, (i) => ctx.set({ qa: String(i + 1) }));
    surface.autoZoom(780, 500);
    const p = ctx.params;
    const lang = () => ctx.lang;
    const tx = (de: string, en: string) => (ctx.lang === 'de' ? de : en);
    const th = (): ChemTheme => ctx.theme;
    const mode = () => p.mode as Mode;

    let atomCols: AtomColors = readAtomColors();
    let colsDark = ctx.theme.dark;
    const refreshColors = () => {
      if (colsDark !== ctx.theme.dark) {
        atomCols = readAtomColors();
        colsDark = ctx.theme.dark;
      }
    };

    let yaw = YAW0;
    let pitch = PITCH0;
    let hits: Hit[] = [];
    let dragAreas: Rect[] = [];

    /** Zwischenspeicher: Punktwolken und Flächennetze hängen nur vom Orbital ab */
    const cloudCache = new Map<OrbitalId, CloudPoint[]>();
    const meshCache = new Map<string, MeshQuad[]>();
    const cachedMesh = (key: string, make: () => MeshQuad[]) => {
      let m = meshCache.get(key);
      if (!m) {
        m = make();
        meshCache.set(key, m);
      }
      return m;
    };

    /* -------------------------------------------------------------- */
    /* Zeichenhilfen                                                   */
    /* -------------------------------------------------------------- */

    function label(t: string, x: number, y: number, o: { color?: string; size?: number; weight?: number; align?: CanvasTextAlign; base?: CanvasTextBaseline; maxW?: number; alt?: string[] } = {}): void {
      const g = surface.g;
      g.save();
      g.font = `${o.weight ?? 600} ${o.size ?? 12}px ${th().font}`;
      // Zu breit: kürzere Fassung nehmen (letzte Fassung notfalls schmaler zeichnen)
      if (o.maxW && g.measureText(t).width > o.maxW) {
        for (const a of o.alt ?? []) {
          t = a;
          if (g.measureText(a).width <= o.maxW) break;
        }
      }
      g.fillStyle = o.color ?? th().muted;
      g.textAlign = o.align ?? 'left';
      g.textBaseline = o.base ?? 'alphabetic';
      g.fillText(t, x, y);
      g.restore();
    }

    const idx = (text: string) => text.replace(/_(\d+)/g, '_{$1}');

    /** Formel bzw. Bezeichnung mit Tiefstellung zeichnen; gibt die Breite zurück */
    function formula(t: string, x: number, y: number, o: { size?: number; color?: string; weight?: number; align?: CanvasTextAlign; maxW?: number } = {}): number {
      const g = surface.g;
      const style = { size: o.size ?? 14, family: th().font, color: o.color ?? th().text, align: o.align ?? ('left' as CanvasTextAlign), weight: o.weight ?? 700 };
      if (o.maxW) {
        const w = measureSubText(g, idx(t), style);
        if (w > o.maxW) style.size = Math.max(9, (style.size * o.maxW) / w);
      }
      return subText(g, idx(t), x, y, style);
    }

    function splitLines(text: string, maxW: number, font: string): string[] {
      const g = surface.g;
      g.save();
      g.font = font;
      const out: string[] = [];
      for (const para of text.split('\n')) {
        let line = '';
        for (const word of para.split(' ')) {
          const next = line ? `${line} ${word}` : word;
          if (g.measureText(next.replace(/[_{}]/g, '')).width > maxW && line) {
            out.push(line);
            line = word;
          } else line = next;
        }
        if (line) out.push(line);
      }
      g.restore();
      return out;
    }

    type Row = Line & { indent: boolean; lh: number; px: number };

    /** Zeilen für eine Kartenbreite umbrechen; `k` vergrößert Schrift und Abstände */
    function cardRows(w: number, lines: Line[], k: number): Row[] {
      const t = th();
      const rows: Row[] = [];
      for (const ln of lines) {
        const px = (ln.size ?? 12) * k;
        const font = `${ln.bold ? 700 : 500} ${px}px ${t.font}`;
        const maxW = w - 24 - (ln.swatch ? 18 * k : 0);
        splitLines(ln.text, maxW, font).forEach((part, i) => rows.push({ ...ln, text: part, swatch: i === 0 ? ln.swatch : undefined, indent: !!ln.swatch, px, lh: px + 5 * k }));
      }
      return rows;
    }

    /** Höhe, die eine Karte braucht (unten so viel Luft wie an den Seiten) */
    const cardNeed = (w: number, lines: Line[], k = 1) => 24 + 18 * k + cardRows(w, lines, k).reduce((s, x) => s + x.lh, 0);

    /** Größte Schrift (maßvoll), bei der alle Karten mit 10 px Abstand in die Höhe passen */
    const cardScale = (w: number, h: number, cards: Line[][]) =>
      [1.3, 1.2, 1.1].find((k) => cards.reduce((s, c) => s + cardNeed(w, c, k) + 10, -10) <= h) ?? 1;

    /** Karte mit Titel und Zeilen; gibt die Unterkante zurück */
    function card(r: Rect, title: string, lines: Line[], accent?: string, k = 1): number {
      const g = surface.g;
      const t = th();
      const pad = 12;
      const rows = cardRows(r.w, lines, k);
      r = { ...r, h: Math.min(r.h, cardNeed(r.w, lines, k)) };
      if (r.h < 40) return r.y;
      drawCard(g, r, t, accent ?? t.series[0]);
      let y = r.y + pad + 12 * k;
      label(title, r.x + pad, y, { color: t.text, weight: 700, size: 13 * k });
      y += 6 * k;
      for (const ln of rows) {
        y += ln.lh;
        if (y > r.y + r.h - 6) break;
        let x = r.x + pad;
        if (ln.swatch) {
          g.save();
          g.fillStyle = ln.swatch;
          g.strokeStyle = withAlpha(t.text, 0.35);
          g.beginPath();
          g.arc(x + 6 * k, y - ln.px * 0.35, 6 * k, 0, Math.PI * 2);
          g.fill();
          g.stroke();
          g.restore();
        }
        if (ln.indent) x += 18 * k;
        subText(g, idx(ln.text), x, y - 4 * k, { size: ln.px, family: t.font, color: ln.color ?? t.text, align: 'left', weight: ln.bold ? 700 : 500 });
      }
      return r.y + r.h;
    }

    /** Hintergrundfläche für ein 3D-Bild */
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
    const fmt = (x: number, d = 2) => ctx.fmt.fixed(x, d);
    const posColor = () => th().series[0]!;
    const negColor = () => th().series[1]!;
    const view = (cx: number, cy: number, u: number): View => ({ cx, cy, u, yaw, pitch });

    /** Legende „+ / −“ für das Vorzeichen der Wellenfunktion */
    function signLegend(x: number, y: number): void {
      const g = surface.g;
      const t = th();
      const items: [string, string][] = [
        [posColor(), tx('ψ > 0', 'ψ > 0')],
        [negColor(), tx('ψ < 0', 'ψ < 0')],
      ];
      let cx = x;
      for (const [c, s] of items) {
        g.save();
        g.fillStyle = c;
        g.beginPath();
        g.arc(cx + 6, y - 4, 6, 0, Math.PI * 2);
        g.fill();
        g.restore();
        label(s, cx + 16, y, { size: 11.5, color: t.text });
        cx += 70;
      }
    }

    /* -------------------------------------------------------------- */
    /* Ansicht: Orbitale                                               */
    /* -------------------------------------------------------------- */

    const orbital = (): Orbital => ORBITALS[p.orb as OrbitalId] ?? ORBITALS['2pz'];

    /** größter Betrag der Winkelfunktion (für die Skalierung der Grenzfläche) */
    function maxAbsY(f: (u: V3) => number): number {
      let m = 0;
      for (let i = 0; i <= 24; i++)
        for (let j = 0; j < 48; j++) {
          const th0 = (i / 24) * Math.PI;
          const ph = (j / 48) * 2 * Math.PI;
          m = Math.max(m, Math.abs(f([Math.sin(th0) * Math.cos(ph), Math.sin(th0) * Math.sin(ph), Math.cos(th0)])));
        }
      return m || 1;
    }

    /** Normalen der Knotenebenen eines Orbitals */
    function nodalPlanes(o: Orbital): V3[] {
      const r2 = Math.SQRT1_2;
      switch (o.id) {
        case '2px':
        case '3px':
          return [[1, 0, 0]];
        case '2py':
        case '3py':
          return [[0, 1, 0]];
        case '2pz':
        case '3pz':
          return [[0, 0, 1]];
        case '3dxy':
          return [
            [1, 0, 0],
            [0, 1, 0],
          ];
        case '3dxz':
          return [
            [1, 0, 0],
            [0, 0, 1],
          ];
        case '3dyz':
          return [
            [0, 1, 0],
            [0, 0, 1],
          ];
        case '3dx2y2':
          return [
            [r2, r2, 0],
            [r2, -r2, 0],
          ];
        default:
          return [];
      }
    }

    /** zwei Spannvektoren einer Ebene mit Normale n */
    function spanOf(n: V3, len: number): [V3, V3] {
      const a: V3 = Math.abs(n[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1];
      const u1: V3 = [n[1] * a[2] - n[2] * a[1], n[2] * a[0] - n[0] * a[2], n[0] * a[1] - n[1] * a[0]];
      const l1 = Math.hypot(...u1);
      const e1: V3 = [(u1[0] / l1) * len, (u1[1] / l1) * len, (u1[2] / l1) * len];
      const u2: V3 = [n[1] * e1[2] - n[2] * e1[1], n[2] * e1[0] - n[0] * e1[2], n[0] * e1[1] - n[1] * e1[0]];
      const l2 = Math.hypot(...u2);
      return [e1, [(u2[0] / l2) * len, (u2[1] / l2) * len, (u2[2] / l2) * len]];
    }

    function drawOrbital3D(area: Rect, o: Orbital, cloud: boolean, nodes: boolean): void {
      const g = surface.g;
      const t = th();
      // Achsen samt Buchstaben reichen bei jeder Drehung höchstens 1,35 Einheiten weit:
      // so bleiben sie unter der Unterzeile und im Bild.
      const top = area.y + 70;
      const bottom = area.y + area.h - 4;
      const u = Math.min(area.w / 2 - 10, (bottom - top) / 2 - 8) / 1.35;
      const v = view(area.x + area.w / 2, (top + bottom) / 2, u);
      const s = new Scene(g, v, t);
      axes(s, 1.25, withAlpha(t.text, 0.45));
      if (cloud) {
        // Maßstab so, dass 95 % der Aufenthaltswahrscheinlichkeit in die Bühne passen;
        // die wenigen Punkte weiter außen werden weggelassen.
        const r95 = radiusFor(o.n, o.l, 0.95);
        const scale = 1.05 / r95;
        let pts = cloudCache.get(o.id);
        if (!pts) {
          pts = sampleCloud(o, o.n === 1 ? 1800 : o.n === 2 ? 2600 : 3200).filter(
            (q) => Math.hypot(q.p[0], q.p[1], q.p[2]) <= r95 * 1.12,
          );
          cloudCache.set(o.id, pts);
        }
        s.cloud(pts, { pos: posColor(), neg: negColor(), size: 2.2, alpha: t.dark ? 0.75 : 0.6, scale });
        // Kern
        s.atom([0, 0, 0], 3, t.text);
      } else {
        const mesh = cachedMesh(`orb:${o.id}`, () => angularMesh(o.Y, 1 / maxAbsY(o.Y), 30, 44));
        s.mesh(mesh, { pos: posColor(), neg: negColor(), alpha: nodes ? 0.92 : 1 });
      }
      if (nodes) {
        for (const n of nodalPlanes(o)) {
          const [a, b] = spanOf(n, 0.9);
          s.plane([0, 0, 0], a, b, t.series[3]!, 0.1);
        }
      }
      s.flush();
    }

    function drawRadialPlot(r: Rect, o: Orbital): void {
      const g = surface.g;
      const t = th();
      const R = rMax(o.n);
      let ymax = 0;
      const N = 240;
      const vals: number[] = [];
      for (let i = 0; i <= N; i++) {
        const v = radialProbability(o.n, o.l, (i / N) * R);
        vals.push(v);
        ymax = Math.max(ymax, v);
      }
      // mindestens 24 px über dem Maximum, damit dessen Beschriftung nicht am Titel klebt
      ymax *= Math.max(1.15, r.h / (r.h - 24));
      const X = (x: number) => r.x + (x / R) * r.w;
      const Y = (y: number) => r.y + r.h - (y / ymax) * r.h;
      const r90 = radiusFor(o.n, o.l, 0.9);
      // Fläche bis zum 90-%-Radius
      g.save();
      g.fillStyle = withAlpha(posColor(), t.dark ? 0.22 : 0.13);
      g.beginPath();
      g.moveTo(X(0), Y(0));
      for (let i = 0; i <= N; i++) {
        const x = (i / N) * R;
        if (x > r90) break;
        g.lineTo(X(x), Y(vals[i]!));
      }
      g.lineTo(X(Math.min(r90, R)), Y(0));
      g.closePath();
      g.fill();
      // Achsen
      g.strokeStyle = withAlpha(t.text, 0.55);
      g.lineWidth = 1.2;
      g.beginPath();
      g.moveTo(r.x, r.y);
      g.lineTo(r.x, r.y + r.h);
      g.lineTo(r.x + r.w, r.y + r.h);
      g.stroke();
      // Kurve
      g.strokeStyle = posColor();
      g.lineWidth = 2.4;
      g.beginPath();
      vals.forEach((v, i) => {
        const x = X((i / N) * R);
        if (i === 0) g.moveTo(x, Y(v));
        else g.lineTo(x, Y(v));
      });
      g.stroke();
      g.restore();
      // Teilstriche
      const step = R <= 6 ? 1 : R <= 16 ? 2 : 5;
      for (let x = 0; x <= R + 1e-9; x += step) {
        g.save();
        g.strokeStyle = withAlpha(t.text, 0.4);
        g.beginPath();
        g.moveTo(X(x), r.y + r.h);
        g.lineTo(X(x), r.y + r.h + 4);
        g.stroke();
        g.restore();
        label(fmt(x, 0), X(x), r.y + r.h + 16, { size: 10.5, align: 'center' });
      }
      label(tx('Abstand r vom Kern (a₀)', 'distance r from nucleus (a₀)'), r.x + r.w, r.y + r.h + 31, { size: 11.5, align: 'right' });
      label(tx('radiale Aufenthaltswahrscheinlichkeit r²R²', 'radial probability r²R²'), r.x, r.y - 8, { size: 11.5 });
      // wahrscheinlichster Abstand
      const rm = mostProbableRadius(o.n, o.l);
      g.save();
      g.strokeStyle = t.series[3]!;
      g.setLineDash([5, 4]);
      g.lineWidth = 1.4;
      g.beginPath();
      g.moveTo(X(rm), Y(0));
      g.lineTo(X(rm), Y(radialProbability(o.n, o.l, rm)) - 6);
      g.stroke();
      g.restore();
      label(`${tx('Maximum', 'maximum')}: ${fmt(rm, 1)} a₀`, Math.min(X(rm) + 6, r.x + r.w - 110), Y(radialProbability(o.n, o.l, rm)) - 8, { size: 11.5, color: t.series[3] });
      // Kugelknoten
      for (const k of radialNodes(o.n, o.l)) {
        g.save();
        g.fillStyle = t.series[1]!;
        g.beginPath();
        g.arc(X(k), Y(0), 4.5, 0, Math.PI * 2);
        g.fill();
        g.restore();
        label(tx('Knoten', 'node'), X(k), Y(0) - 10, { size: 12, align: 'center', color: t.series[1] });
      }
      if (r90 < R) label('90 %', X(r90) - 4, Y(0) - 8, { size: 10.5, align: 'right', color: posColor() });
    }

    function drawOrbitals(W: number, H: number): void {
      const t = th();
      const o = orbital();
      const wide = wideOf(W, H);
      hits = [];
      const rm = mostProbableRadius(o.n, o.l);
      const lines: Line[] = [
        { text: tx(`Hauptquantenzahl n = ${o.n}, Typ ${'spd'[o.l]} (Nebenquantenzahl l = ${o.l})`, `principal quantum number n = ${o.n}, type ${'spd'[o.l]} (l = ${o.l})`), bold: true },
        { text: `${tx('Knoten', 'Nodes')}: ${o.nodes[lang()]}`, swatch: t.series[3] },
        {
          text: tx(`Wahrscheinlichster Abstand: ${fmt(rm, 1)} a₀ ≈ ${Math.round(rm * BOHR_PM)} pm`, `Most probable distance: ${fmt(rm, 1)} a₀ ≈ ${Math.round(rm * BOHR_PM)} pm`),
          swatch: posColor(),
        },
        {
          text: tx(
            `Innerhalb von ${fmt(radiusFor(o.n, o.l, 0.9), 1)} a₀ ist das Elektron mit 90 % Wahrscheinlichkeit.`,
            `Within ${fmt(radiusFor(o.n, o.l, 0.9), 1)} a₀ the electron is found with 90 % probability.`,
          ),
        },
        { text: tx(`Energie im H-Atom: ${fmt(hydrogenEnergy(o.n), 2)} eV`, `Energy in the H atom: ${fmt(hydrogenEnergy(o.n), 2)} eV`) },
      ];
      // Handy: Die Steckbrief-Karte soll ganz zu sehen sein, das Diagramm bekommt den Rest.
      const need = cardNeed(W - 16, lines);
      const areaH = wide ? H - 16 : Math.min(H * 0.46, H - 26 - need - 40 - 100);
      const area: Rect = wide ? { x: 8, y: 8, w: W * 0.5, h: H - 16 } : { x: 8, y: 8, w: W - 16, h: areaH };
      dragAreas = [area];
      stage(area);
      const cloud = p.dar === 'wolke';
      drawOrbital3D(area, o, cloud, !!p.kn);
      formula(o.label, area.x + 14, area.y + 30, { size: 22 });
      label(cloud ? tx('Punktwolke: jeder Punkt ein möglicher Aufenthaltsort', 'dot cloud: each dot a possible position') : tx('Grenzfläche: Form des Orbitals (Richtungsanteil)', 'boundary surface: shape of the orbital (angular part)'), area.x + 14, area.y + 60, {
        size: 11.5,
      });
      signLegend(area.x + 14, area.y + area.h - 16);
      rotButtons(area);

      const right: Rect = wide ? { x: area.x + area.w + 14, y: 8, w: W - area.w - 30, h: H - 16 } : { x: 8, y: area.y + area.h + 10, w: W - 16, h: H - area.h - 26 };
      const plotH = Math.min(wide ? right.h * 0.42 : right.h - need - 40, 220);
      const pr: Rect = { x: right.x + 12, y: right.y + 24, w: right.w - 24, h: plotH - 24 };
      drawRadialPlot(pr, o);
      const cardY = pr.y + pr.h + (wide ? 44 : 40);
      card({ x: right.x, y: cardY, w: right.w, h: right.y + right.h - cardY }, tx('Steckbrief des Orbitals', 'Orbital profile'), lines, posColor());
    }

    /* -------------------------------------------------------------- */
    /* Ansicht: Besetzung und Selbst besetzen                          */
    /* -------------------------------------------------------------- */

    const zVal = () => Math.max(1, Math.min(Z_MAX, Math.round(p.z)));
    const qVal = () => {
      const z = zVal();
      const q = Math.round(p.q);
      return validCharge(z, q) ? q : 0;
    };

    /** Symbol mit Ladung, z. B. „Fe²⁺“ */
    const particleName = (z: number, q: number) => `${elementByZ(z)?.symbol ?? '?'}${chargeSup(q)}`;

    /**
     * Energieniveauschema mit Kästchen. Spalten: s links, p Mitte, d rechts.
     * Gibt die Rechtecke aller Kästchen zurück (Index wie im Kästchen-String).
     */
    function drawLevels(r: Rect, states: number[], o: { highlight?: number; interactive?: boolean; issues?: Issue[] } = {}): Rect[] {
      const g = surface.g;
      const t = th();
      const eMax = LEVELS[LEVELS.length - 1]!.e;
      const top = r.y + 26;
      const bottom = r.y + r.h - 22;
      const Y = (e: number) => bottom - (e / eMax) * (bottom - top);
      const size = Math.max(16, Math.min(32, (r.w - 120) / 10.5, (bottom - top) / 9));
      const colX = [r.x + 70, r.x + 70 + size * 2.2, r.x + 70 + size * 6.4];
      // Energieachse
      g.save();
      g.strokeStyle = withAlpha(t.text, 0.5);
      g.fillStyle = withAlpha(t.text, 0.5);
      g.lineWidth = 1.4;
      g.beginPath();
      g.moveTo(r.x + 20, bottom + 6);
      g.lineTo(r.x + 20, top - 10);
      g.stroke();
      g.beginPath();
      g.moveTo(r.x + 20, top - 16);
      g.lineTo(r.x + 15, top - 6);
      g.lineTo(r.x + 25, top - 6);
      g.closePath();
      g.fill();
      g.restore();
      g.save();
      g.translate(r.x + 12, (top + bottom) / 2);
      g.rotate(-Math.PI / 2);
      label(tx('Energie', 'Energy'), 0, 0, { size: 11.5, align: 'center' });
      g.restore();
      const rects: Rect[] = [];
      const counts = levelCounts(states);
      const flagged = new Set((o.issues ?? []).map((i) => i.level).filter(Boolean));
      for (const lv of LEVELS) {
        const off = boxOffset(lv.id);
        const x = colX[lv.l]!;
        const y = Y(lv.e) - size / 2;
        const part = states.slice(off, off + lv.boxes);
        const hl = o.highlight !== undefined && o.highlight >= off && o.highlight < off + lv.boxes ? o.highlight - off : undefined;
        const box = drawBoxes(g, x, y, part, {
          size,
          theme: t,
          arrow: t.text,
          highlight: hl,
          highlightColor: t.series[3],
          frame: flagged.has(lv.id) ? t.series[1] : undefined,
        });
        rects.push(...box);
        label(lv.id, x - 8, y + size / 2 + 4, { size: 12.5, align: 'right', color: t.text, weight: 700 });
        const e = counts[lv.id];
        if (e > 0) label(`${e}`, x + lv.boxes * size + 6, y + size / 2 + 4, { size: 11, color: t.muted });
      }
      if (o.interactive) {
        rects.forEach((rc, i) => hits.push({ id: `box:${i}`, rect: rc, label: tx(`Kästchen ${i + 1}`, `Box ${i + 1}`) }));
      }
      return rects;
    }

    const RULE_NAME: Record<string, { de: string; en: string }> = {
      aufbau: L('Aufbauprinzip', 'Aufbau principle'),
      hund: L('Hundsche Regel', 'Hund’s rule'),
      pauli: L('Pauli-Prinzip', 'Pauli principle'),
      ausnahme: L('Ausnahme', 'Exception'),
    };

    function drawFilling(W: number, H: number): void {
      const t = th();
      const z = zVal();
      const q = qVal();
      const wide = wideOf(W, H);
      hits = [];
      dragAreas = [];
      const info = stepInfo(z);
      const c = ionCounts(z, q);
      const lines: Line[] = [
        { text: configText(c), bold: true, size: 13 },
        { text: `${tx('Kurzform', 'Short form')}: ${shortConfig(c)}` },
        { text: tx(`Ungepaarte Elektronen: ${unpairedCount(z, q)}`, `Unpaired electrons: ${unpairedCount(z, q)}`), swatch: t.series[3] },
      ];
      if (q === 0) lines.push({ text: `${tx('Valenzelektronen', 'Valence electrons')}: ${valenceText(z)[lang()]}` });
      const second: Line[] =
        q === 0
          ? [{ text: `${RULE_NAME[info.rule]![lang()]}`, bold: true, swatch: info.rule === 'ausnahme' ? t.series[1] : t.series[3] }, { text: info.text[lang()] }]
          : q > 0
            ? [
                {
                  text: tx(
                    `${particleName(z, q)}: Das Atom gibt ${q} Elektron${q === 1 ? '' : 'en'} ab – zuerst aus der äußersten Schale (größtes n).`,
                    `${particleName(z, q)}: the atom loses ${q} electron${q === 1 ? '' : 's'} – first from the outermost shell (largest n).`,
                  ),
                },
                ...(z >= 21 && z <= 30
                  ? [
                      {
                        text: tx('Nebengruppe: 4s wird vor 3d abgegeben, obwohl 4s vorher besetzt wurde.', 'Transition metal: 4s is lost before 3d, although 4s was filled first.'),
                        swatch: t.series[1],
                        bold: true,
                      } as Line,
                    ]
                  : []),
              ]
            : [
                {
                  text: tx(
                    `${particleName(z, q)}: Das Atom nimmt ${-q} Elektron${q === -1 ? '' : 'en'} auf – nach dem Aufbauprinzip in das nächste freie Kästchen.`,
                    `${particleName(z, q)}: the atom gains ${-q} electron${q === -1 ? '' : 's'} – by the Aufbau principle into the next free box.`,
                  ),
                },
              ];
      // Am PC größere Schrift, am Handy gibt das Schema so viel Höhe ab, wie die Karten brauchen.
      const need = cardNeed(W - 16, lines) + 10 + cardNeed(W - 16, second);
      const areaH = wide ? H - 16 : Math.max(H * 0.45, Math.min(H * 0.56, H - 26 - need));
      const area: Rect = wide ? { x: 8, y: 8, w: W * 0.56, h: H - 16 } : { x: 8, y: 8, w: W - 16, h: areaH };
      stage(area);
      const states = groundBoxes(z, q);
      drawLevels(area, states, { highlight: q === 0 ? info.box : undefined });
      const el = elementByZ(z);
      // Teilchen unten rechts: dort ist neben 1s/2s immer Platz (oben liegen 3d und 4p)
      formula(`${particleName(z, q)}`, area.x + area.w - 14, area.y + area.h - 34, { size: 22, align: 'right' });
      label(`${el?.name[lang()] ?? ''}${q !== 0 ? tx('-Ion', ' ion') : ''} · Z = ${z}`, area.x + area.w - 14, area.y + area.h - 14, { size: 12, align: 'right' });

      const right: Rect = wide ? { x: area.x + area.w + 14, y: 8, w: W - area.w - 30, h: H - 16 } : { x: 8, y: area.y + area.h + 10, w: W - 16, h: H - area.h - 26 };
      const k = wide ? cardScale(right.w, right.h, [lines, second]) : 1;
      const b1 = card({ x: right.x, y: right.y, w: right.w, h: right.h }, tx('Elektronenkonfiguration', 'Electron configuration'), lines, t.series[0], k);
      card({ x: right.x, y: b1 + 10, w: right.w, h: right.y + right.h - b1 - 10 }, q === 0 ? tx(`Das ${z}. Elektron`, `Electron no. ${z}`) : tx('Ion', 'Ion'), second, t.series[3], k);
    }

    /* Selbst besetzen */
    let issues: Issue[] | null = null;

    function selfState(): number[] {
      return decodeBoxes(String(p.bs ?? ''));
    }

    function drawSelf(W: number, H: number): void {
      const t = th();
      const z = zVal();
      const q = qVal();
      const wide = wideOf(W, H);
      hits = [];
      dragAreas = [];
      const st = selfState();
      const el = elementByZ(z);
      const total = ionCounts(z, q);
      const want = LEVELS.reduce((s, l) => s + total[l.id], 0);
      const intro: Line[] = [
        { text: tx(`Trage die Elektronen von ${el?.name.de ?? ''}${q !== 0 ? `-Ion ${particleName(z, q)}` : ''} ein (${want} Elektronen).`, `Enter the electrons of ${el?.name.en ?? ''}${q !== 0 ? ` ion ${particleName(z, q)}` : ''} (${want} electrons).`), bold: true },
        { text: tx('Tippe ein Kästchen: leer → ↑ → ↑↓ → ↓ → leer.', 'Tap a box: empty → ↑ → ↑↓ → ↓ → empty.') },
        { text: tx('Zwei Pfeile in dieselbe Richtung in einem Kästchen gibt es nicht (Pauli-Prinzip).', 'Two arrows in the same direction in one box do not exist (Pauli principle).'), swatch: t.series[4] },
      ];
      const ok = issues !== null && issues.length === 0;
      const result: Line[] | null = !issues
        ? null
        : ok
          ? [
              { text: tx('Richtig! Alle Regeln sind erfüllt.', 'Correct! All rules are satisfied.'), bold: true, swatch: t.series[2] },
              { text: `${configText(ionCounts(z, q))}` },
            ]
          : issues.map((i) => ({ text: i.text[lang()], swatch: i.id === 'ausnahme' ? t.series[3] : t.series[1] }));
      const cards = result ? [intro, result] : [intro];
      const need = cards.reduce((s, c) => s + cardNeed(W - 16, c) + 10, -10);
      const areaH = wide ? H - 16 : Math.max(H * 0.45, Math.min(H * 0.56, H - 26 - need));
      const area: Rect = wide ? { x: 8, y: 8, w: W * 0.56, h: H - 16 } : { x: 8, y: 8, w: W - 16, h: areaH };
      stage(area);
      drawLevels(area, st, { interactive: true, issues: issues ?? [] });
      formula(particleName(z, q), area.x + area.w - 14, area.y + area.h - 34, { size: 22, align: 'right' });
      const have = LEVELS.reduce((s, l) => s + levelCounts(st)[l.id], 0);
      label(tx(`${have} von ${want} Elektronen eingetragen`, `${have} of ${want} electrons entered`), area.x + area.w - 14, area.y + area.h - 14, {
        size: 12,
        align: 'right',
        color: have === want ? t.series[2] : t.muted,
      });

      const right: Rect = wide ? { x: area.x + area.w + 14, y: 8, w: W - area.w - 30, h: H - 16 } : { x: 8, y: area.y + area.h + 10, w: W - 16, h: H - area.h - 26 };
      const k = wide ? cardScale(right.w, right.h, cards) : 1;
      const b1 = card({ x: right.x, y: right.y, w: right.w, h: right.h }, tx('Aufgabe', 'Task'), intro, t.series[0], k);
      if (result) card({ x: right.x, y: b1 + 10, w: right.w, h: right.y + right.h - b1 - 10 }, ok ? tx('Ergebnis', 'Result') : tx('Noch nicht richtig', 'Not right yet'), result, ok ? t.series[2] : t.series[1], k);
    }

    /* -------------------------------------------------------------- */
    /* Ansicht: Hybridisierung                                         */
    /* -------------------------------------------------------------- */

    const molecule = (): HybridMolecule => MOLECULES[p.mol as MoleculeId] ?? MOLECULES.ch4;
    const stepVal = () => Math.max(1, Math.min(4, Math.round(p.st)));

    /** Kästchen der Valenzschale mit Energiestufen zeichnen */
    function drawValenceBoxes(r: Rect, m: HybridMolecule, step: number): void {
      const g = surface.g;
      const t = th();
      const vb = valenceBoxes(m);
      const size = Math.max(20, Math.min(34, r.w / 9, r.h / 4));
      const yLow = r.y + r.h - size - 18;
      const yHigh = r.y + 30;
      const yMid = (yLow + yHigh) / 2;
      const x0 = r.x + 60;
      const style = { size, theme: t, arrow: t.text };
      if (step <= 2) {
        const states = step === 1 ? vb.ground : vb.excited;
        drawBoxes(g, x0, yLow, states.slice(0, 1), style);
        label('2s', x0 - 8, yLow + size / 2 + 4, { size: 12.5, align: 'right', color: t.text, weight: 700 });
        drawBoxes(g, x0 + size * 2, yHigh, states.slice(1), style);
        label('2p', x0 + size * 2 - 8, yHigh + size / 2 + 4, { size: 12.5, align: 'right', color: t.text, weight: 700 });
        if (step === 2 && m.promote) {
          // Pfeil: Elektron wird angehoben
          g.save();
          g.strokeStyle = t.series[3]!;
          g.fillStyle = t.series[3]!;
          g.lineWidth = 2;
          g.setLineDash([5, 4]);
          const ax = x0 + size / 2;
          const bx = x0 + size * 2 + size * (m.valence - 1 - 0.5);
          g.beginPath();
          g.moveTo(ax, yLow - 4);
          g.quadraticCurveTo(ax, yHigh + size + 20, bx, yHigh + size + 6);
          g.stroke();
          g.setLineDash([]);
          g.beginPath();
          g.moveTo(bx, yHigh + size + 2);
          g.lineTo(bx - 9, yHigh + size + 8);
          g.lineTo(bx - 4, yHigh + size + 14);
          g.closePath();
          g.fill();
          g.restore();
        }
      } else {
        const h = HYBRID_NAMES[m.type];
        drawBoxes(g, x0, yMid, vb.hybrid, { ...style, fill: withAlpha(posColor(), t.dark ? 0.18 : 0.1) });
        label(h, x0 - 8, yMid + size / 2 + 4, { size: 12.5, align: 'right', color: posColor(), weight: 700 });
        if (vb.rest.length) {
          const xr = x0 + vb.hybrid.length * size + size * 1.6;
          drawBoxes(g, xr, yHigh, vb.rest, { ...style, fill: withAlpha(t.series[3]!, t.dark ? 0.18 : 0.1) });
          label('2p', xr - 8, yHigh + size / 2 + 4, { size: 12.5, align: 'right', color: t.series[3], weight: 700 });
        }
        // freie Elektronenpaare markieren
        const pairs = vb.hybrid.filter((b) => b === 2).length;
        if (pairs > 0 && step === 4) label(tx(`${pairs} freie${pairs === 1 ? 's' : ''} Elektronenpaar${pairs === 1 ? '' : 'e'}`, `${pairs} lone pair${pairs === 1 ? '' : 's'}`), x0, yMid + size + 18, { size: 11.5, color: t.series[4] });
      }
      // Energiepfeil
      g.save();
      g.strokeStyle = withAlpha(t.text, 0.45);
      g.lineWidth = 1.3;
      g.beginPath();
      g.moveTo(r.x + 16, yLow + size);
      g.lineTo(r.x + 16, yHigh - 4);
      g.stroke();
      g.restore();
      label('E', r.x + 16, yHigh - 10, { size: 11.5, align: 'center' });
    }

    /** Hybridorbitale (und übrige p-Orbitale) eines Atoms in die Szene legen */
    function addHybridAtom(s: Scene, center: V3, type: 'sp3' | 'sp2' | 'sp', dirs: V3[], o: { lone?: number[]; scale: number; pOrbitals?: V3[]; alpha?: number }): void {
      const t = th();
      dirs.forEach((d, i) => {
        const f0 = hybridFunction(type, d);
        // Darstellung über ψ³ (Vorzeichen bleibt): schlanke Keulen wie im Lehrbuch, kleine Gegenkeule
        const f = (uu: V3) => {
          const val = f0(uu);
          return val * val * val;
        };
        const key = `hyb3:${type}:${d.map((x) => x.toFixed(3)).join(',')}:${center.join(',')}:${o.scale}`;
        const mesh = cachedMesh(key, () => angularMesh(f, o.scale / maxAbsY(f), 20, 28, center));
        const lone = o.lone?.includes(i);
        s.mesh(mesh, { pos: lone ? t.series[4]! : posColor(), neg: negColor(), alpha: o.alpha ?? 0.85 });
      });
      for (const pd of o.pOrbitals ?? []) {
        const f = (u: V3) => {
          const c = u[0] * pd[0] + u[1] * pd[1] + u[2] * pd[2];
          return c * c * c;
        };
        const key = `p3:${pd.map((x) => x.toFixed(3)).join(',')}:${center.join(',')}:${o.scale}`;
        const mesh = cachedMesh(key, () => angularMesh(f, o.scale * 0.8, 18, 26, center));
        s.mesh(mesh, { pos: t.series[3]!, neg: withAlpha(t.series[3]!, 0.5), alpha: 0.55 });
      }
    }

    function hybridScene(area: Rect, m: HybridMolecule, step: number): void {
      const g = surface.g;
      const t = th();
      const two = m.id === 'c2h4' || m.id === 'c2h2';
      const u = Math.min(area.w, area.h - 50) * (two ? 0.24 : 0.27);
      const v = view(area.x + area.w / 2, area.y + area.h / 2 + 16, u);
      const s = new Scene(g, v, t);
      const centerCol = atomColor(atomCols, m.center);
      if (step <= 2) {
        // unhybridisiert: 2s-Kugel und drei 2p-Orbitale
        s.mesh(cachedMesh('s', () => sphereMesh(0.45, [0, 0, 0])), { pos: posColor(), neg: negColor(), alpha: 0.5 });
        const pDirs: V3[] = [
          [1, 0, 0],
          [0, 1, 0],
          [0, 0, 1],
        ];
        pDirs.forEach((d, i) => {
          const f = (uu: V3) => {
            const c = uu[0] * d[0] + uu[1] * d[1] + uu[2] * d[2];
            return c * c * c;
          };
          s.mesh(
            cachedMesh(`p03:${i}`, () => angularMesh(f, 1.1, 18, 26)),
            { pos: [t.series[0]!, t.series[5]!, t.series[2]!][i]!, neg: negColor(), alpha: 0.6 },
          );
        });
        axes(s, 1.4, withAlpha(t.text, 0.4));
        s.atom([0, 0, 0], 9, centerCol, m.center);
        s.flush();
        return;
      }
      const dirs = hybridDirections(m.type);
      let mark: V3 | null = null;
      const lone = m.partners.map((x, i) => (x === null ? i : -1)).filter((i) => i >= 0);
      const nRest = 4 - HYBRID_COUNT[m.type];
      const restDirs: V3[] = nRest === 1 ? [[0, 0, 1]] : nRest === 2 ? [[0, 1, 0], [0, 0, 1]] : [];
      if (!two) {
        addHybridAtom(s, [0, 0, 0], m.type, dirs, { lone: step === 4 ? lone : [], scale: 1, pOrbitals: restDirs, alpha: step === 4 ? 0.55 : 0.85 });
        s.atom([0, 0, 0], 9, centerCol, m.center);
        if (step === 4) {
          dirs.forEach((d, i) => {
            const partner = m.partners[i];
            if (!partner) return;
            const pos: V3 = [d[0] * 1.35, d[1] * 1.35, d[2] * 1.35];
            s.line([0, 0, 0], pos, withAlpha(t.text, 0.55), 2.2);
            s.atom(pos, partner === 'H' ? 10 : 13, atomColor(atomCols, partner), partner);
          });
          mark = angleMark(s, dirs, m);
        }
      } else {
        // zwei C-Atome auf der x-Achse
        const dx = 0.95;
        const left: V3 = [-dx, 0, 0];
        const rightC: V3 = [dx, 0, 0];
        const dirsL = m.type === 'sp2' ? hybridDirections('sp2') : hybridDirections('sp');
        const dirsR = dirsL.map((d) => [-d[0], d[1], d[2]] as V3);
        const alpha = step === 4 ? 0.55 : 0.85;
        addHybridAtom(s, left, m.type, dirsL, { scale: 0.8, pOrbitals: restDirs, alpha });
        addHybridAtom(s, rightC, m.type, dirsR, { scale: 0.8, pOrbitals: restDirs, alpha });
        s.atom(left, 9, centerCol, 'C');
        s.atom(rightC, 9, centerCol, 'C');
        if (step === 4) {
          s.line(left, rightC, withAlpha(t.text, 0.55), 2.2);
          for (const [c, ds] of [
            [left, dirsL],
            [rightC, dirsR],
          ] as [V3, V3[]][]) {
            ds.forEach((d, i) => {
              if (i === 0) return; // zeigt zum anderen C
              const pos: V3 = [c[0] + d[0] * 1.05, c[1] + d[1] * 1.05, c[2] + d[2] * 1.05];
              s.line(c, pos, withAlpha(t.text, 0.55), 2.2);
              s.atom(pos, 9, atomColor(atomCols, 'H'), 'H');
            });
          }
        }
      }
      s.flush();
      // Atome reichen höchstens 1,35 Einheiten weit: die Plakette liegt schräg oben rechts außerhalb
      if (mark) angleBadge(area, v, mark, `${fmt(m.angle, m.angle % 1 ? 1 : 0)}°`);
    }

    /** Plakette mit dem Bindungswinkel, mit feiner Linie zum Winkelbogen */
    function angleBadge(area: Rect, v: View, mark: V3, text: string): void {
      const g = surface.g;
      const t = th();
      const from = project(mark, v);
      g.save();
      g.font = `700 13px ${t.font}`;
      const w = g.measureText(text).width + 14;
      const h = 22;
      const R = v.u * 1.35 + 32;
      const x = Math.min(area.x + area.w - w / 2 - 8, v.cx + R * 0.77);
      const y = Math.max(area.y + 58 + h / 2, v.cy - R * 0.64);
      g.strokeStyle = withAlpha(t.series[3]!, 0.7);
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(from.x, from.y);
      g.lineTo(x, y);
      g.stroke();
      g.fillStyle = t.bg;
      g.strokeStyle = t.series[3]!;
      roundRect(g, x - w / 2, y - h / 2, w, h, 8);
      g.fill();
      g.stroke();
      g.fillStyle = t.text;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(text, x, y + 0.5);
      g.restore();
    }

    /** Winkel zwischen zwei Bindungen markieren; gibt die Mitte des Bogens zurück */
    function angleMark(s: Scene, dirs: V3[], m: HybridMolecule): V3 | null {
      const t = th();
      const bonded = dirs.filter((_, i) => m.partners[i] !== null);
      if (bonded.length < 2) return null;
      const a = bonded[0]!;
      const b = bonded[1]!;
      // gestreckt (180°): Halbbogen quer zur Achse, sonst fiele der Bogen mit der Bindung zusammen
      const straight = dot3(a, b) < -0.999;
      const side: V3 = unit3(Math.abs(a[2]) > 0.9 ? [a[2], 0, -a[0]] : [-a[0] * a[2], -a[1] * a[2], 1 - a[2] * a[2]]);
      const N = 14;
      let prev: V3 | null = null;
      for (let k = 0; k <= N; k++) {
        const w = k / N;
        const [c0, c1] = straight ? [Math.cos(Math.PI * w), Math.sin(Math.PI * w)] : [1 - w, w];
        const e = straight ? side : b;
        const v: V3 = [a[0] * c0 + e[0] * c1, a[1] * c0 + e[1] * c1, a[2] * c0 + e[2] * c1];
        const l = Math.hypot(...v) || 1;
        const q: V3 = [(v[0] / l) * 0.55, (v[1] / l) * 0.55, (v[2] / l) * 0.55];
        if (prev) s.line(prev, q, t.series[3]!, 2, undefined, -0.3);
        prev = q;
      }
      const mid = unit3(straight ? side : [a[0] + b[0], a[1] + b[1], a[2] + b[2]]);
      return [mid[0] * 0.55, mid[1] * 0.55, mid[2] * 0.55];
    }

    function drawHybrid(W: number, H: number): void {
      const t = th();
      const m = molecule();
      const step = stepVal();
      const wide = wideOf(W, H);
      hits = [];
      const area: Rect = wide ? { x: W * 0.44, y: 8, w: W * 0.56 - 8, h: H - 16 } : { x: 8, y: 8, w: W - 16, h: H * 0.44 };
      dragAreas = [area];
      stage(area);
      hybridScene(area, m, step);
      formula(m.formula, area.x + 14, area.y + 30, { size: 20 });
      label(
        step <= 2
          ? tx('2s- und 2p-Orbitale (noch nicht gemischt)', '2s and 2p orbitals (not yet mixed)')
          : step === 3
            ? tx(`${HYBRID_COUNT[m.type]} ${HYBRID_NAMES[m.type]}-Hybridorbitale, ${fmt(HYBRID_ANGLE[m.type], HYBRID_ANGLE[m.type] % 1 ? 1 : 0)}°`, `${HYBRID_COUNT[m.type]} ${HYBRID_NAMES[m.type]} hybrid orbitals, ${fmt(HYBRID_ANGLE[m.type], HYBRID_ANGLE[m.type] % 1 ? 1 : 0)}°`)
            : tx('Bindungen zu den Partneratomen', 'bonds to the partner atoms'),
        area.x + 14,
        area.y + 50,
        { size: 11.5 },
      );
      rotButtons(area);

      const left: Rect = wide ? { x: 8, y: 8, w: W * 0.44 - 22, h: H - 16 } : { x: 8, y: area.y + area.h + 10, w: W - 16, h: H - area.h - 26 };
      // Schritt-Leiste
      const g = surface.g;
      const sw = left.w / 4;
      STEP_TITLES.forEach((st, i) => {
        const x = left.x + i * sw;
        const active = i + 1 === step;
        g.save();
        g.fillStyle = active ? withAlpha(t.series[0]!, t.dark ? 0.35 : 0.16) : withAlpha(t.text, 0.05);
        roundRect(g, x + 2, left.y, sw - 4, 30, 8);
        g.fill();
        g.restore();
        // Schriftgröße an die Breite anpassen; notfalls nur die Nummer zeigen
        let txt = st[lang()].replace(/^\d · /, `${i + 1}. `);
        let size = 11.5;
        g.save();
        for (;;) {
          g.font = `700 ${size}px ${t.font}`;
          if (g.measureText(txt).width <= sw - 10) break;
          if (size > 9.5) size -= 0.5;
          else {
            txt = `${i + 1}`;
            size = 12;
            break;
          }
        }
        g.restore();
        label(txt, x + sw / 2, left.y + 19, { size, align: 'center', color: active ? t.text : t.muted, weight: active ? 700 : 500 });
        hits.push({ id: `step:${i + 1}`, rect: { x, y: left.y, w: sw, h: 30 }, label: st[lang()] });
      });
      const boxR: Rect = { x: left.x, y: left.y + 38, w: left.w, h: Math.min(left.h * 0.4, 190) };
      drawValenceBoxes(boxR, m, step);
      const lines: Line[] = [{ text: stepText(m, step)[lang()] }];
      if (step === 4) {
        lines.push({ text: tx(`σ-Bindungen am ${m.center}: ${m.sigmaBonds}, π-Bindungen: ${m.piBonds}`, `σ bonds at ${m.center}: ${m.sigmaBonds}, π bonds: ${m.piBonds}`), swatch: posColor(), bold: true });
        lines.push({ text: tx(`Gemessener Bindungswinkel: ${fmt(m.angle, m.angle % 1 ? 1 : 0)}°`, `Measured bond angle: ${fmt(m.angle, m.angle % 1 ? 1 : 0)}°`), swatch: t.series[3] });
      }
      card({ x: left.x, y: boxR.y + boxR.h + 8, w: left.w, h: left.y + left.h - (boxR.y + boxR.h + 8) }, `${m.name[lang()]} · ${STEP_TITLES[step - 1]![lang()]}`, lines, t.series[0]);
    }

    /* -------------------------------------------------------------- */
    /* Ansicht: σ und π                                                */
    /* -------------------------------------------------------------- */

    const overlapCase = () => OVERLAPS[p.ov as OverlapId] ?? OVERLAPS.pppi;
    const twist = () => Math.max(0, Math.min(90, p.tw));

    function pMesh(dir: V3, center: V3, scale: number, flip = false): MeshQuad[] {
      const key = `pp:${dir.map((x) => x.toFixed(3)).join(',')}:${center.join(',')}:${scale}:${flip}`;
      // Darstellung über ψ·|ψ|: Hantelform mit deutlich getrennten Lappen
      return cachedMesh(key, () =>
        angularMesh(
          (uu) => {
            const c = (flip ? -1 : 1) * (uu[0] * dir[0] + uu[1] * dir[1] + uu[2] * dir[2]);
            return c * Math.abs(c);
          },
          scale,
          20,
          30,
          center,
        ),
      );
    }

    /** Richtung z, um die x-Achse um tw Grad gedreht */
    const twisted = (deg: number): V3 => {
      const a = (deg * Math.PI) / 180;
      return [0, -Math.sin(a), Math.cos(a)];
    };

    function bondScene(area: Rect): void {
      const g = surface.g;
      const t = th();
      const oc = overlapCase();
      const u = Math.min(area.w, area.h - 50) * (area.w > area.h ? 0.28 : 0.24);
      const v = view(area.x + area.w / 2, area.y + area.h / 2 + 14, u);
      const s = new Scene(g, v, t);
      const tw = twist();
      const hCol = atomColor(atomCols, 'H');
      const cCol = atomColor(atomCols, 'C');
      const a = 0.5;
      const style = { pos: posColor(), neg: negColor(), alpha: 0.62 };
      s.line([-2, 0, 0], [2, 0, 0], withAlpha(t.text, 0.3), 1.2, [4, 4], 0.5);
      if (oc.id === 'ss') {
        s.mesh(cachedMesh('ss:a', () => sphereMesh(0.85, [-0.55, 0, 0], 16, 24)), style);
        s.mesh(cachedMesh('ss:b', () => sphereMesh(0.85, [0.55, 0, 0], 16, 24)), style);
        s.atom([-0.55, 0, 0], 8, hCol, 'H');
        s.atom([0.55, 0, 0], 8, hCol, 'H');
      } else if (oc.id === 'sp') {
        s.mesh(cachedMesh('sp:h', () => sphereMesh(0.75, [-1.0, 0, 0], 16, 24)), style);
        s.mesh(pMesh([1, 0, 0], [0.55, 0, 0], 1.25, true), style);
        s.atom([-1.0, 0, 0], 8, hCol, 'H');
        s.atom([0.55, 0, 0], 12, atomColor(atomCols, 'Cl'), 'Cl');
      } else if (oc.id === 'ppsigma') {
        // die Drehung um die Achse ändert die σ-Überlappung nicht
        s.mesh(pMesh([1, 0, 0], [-0.75, 0, 0], 1.25), style);
        s.mesh(pMesh([1, 0, 0], [0.75, 0, 0], 1.25, true), style);
        s.atom([-0.75, 0, 0], 12, atomColor(atomCols, 'Cl'), 'Cl');
        s.atom([0.75, 0, 0], 12, atomColor(atomCols, 'Cl'), 'Cl');
      } else if (oc.id === 'pppi') {
        s.mesh(pMesh([0, 0, 1], [-a, 0, 0], 1.4), style);
        s.mesh(pMesh(twisted(tw), [a, 0, 0], 1.4), style);
        s.atom([-a, 0, 0], 9, cCol);
        s.atom([a, 0, 0], 9, cCol);
      } else if (oc.id === 'ethen') {
        s.mesh(pMesh([0, 0, 1], [-a, 0, 0], 1.3), style);
        s.mesh(pMesh(twisted(tw), [a, 0, 0], 1.3), style);
        s.line([-a, 0, 0], [a, 0, 0], withAlpha(t.text, 0.65), 3);
        const tr = (tw * Math.PI) / 180;
        for (const sgn of [-1, 1]) {
          const hl: V3 = [-a - 0.55, sgn * 0.95, 0];
          s.line([-a, 0, 0], hl, withAlpha(t.text, 0.55), 2.2);
          s.atom(hl, 8, hCol, 'H');
          // rechte H-Atome drehen mit
          const y = sgn * 0.95;
          const hr: V3 = [a + 0.55, y * Math.cos(tr), y * Math.sin(tr)];
          s.line([a, 0, 0], hr, withAlpha(t.text, 0.55), 2.2);
          s.atom(hr, 8, hCol, 'H');
        }
        s.atom([-a, 0, 0], 10, cCol, 'C');
        s.atom([a, 0, 0], 10, cCol, 'C');
      } else {
        const st2 = { pos: t.series[5]!, neg: withAlpha(t.series[5]!, 0.6), alpha: 0.55 };
        s.mesh(pMesh([0, 0, 1], [-a, 0, 0], 1.05), style);
        s.mesh(pMesh([0, 0, 1], [a, 0, 0], 1.05), style);
        s.mesh(pMesh([0, 1, 0], [-a, 0, 0], 1.05), st2);
        s.mesh(pMesh([0, 1, 0], [a, 0, 0], 1.05), st2);
        s.line([-a, 0, 0], [a, 0, 0], withAlpha(t.text, 0.65), 3);
        s.line([-a, 0, 0], [-a - 0.95, 0, 0], withAlpha(t.text, 0.55), 2.2);
        s.line([a, 0, 0], [a + 0.95, 0, 0], withAlpha(t.text, 0.55), 2.2);
        s.atom([-a - 0.95, 0, 0], 8, hCol, 'H');
        s.atom([a + 0.95, 0, 0], 8, hCol, 'H');
        s.atom([-a, 0, 0], 10, cCol, 'C');
        s.atom([a, 0, 0], 10, cCol, 'C');
      }
      s.flush();
    }

    /** relative Überlappung der aktuellen Auswahl (0 … 1) */
    function overlapValue(): number {
      const oc = overlapCase();
      if (oc.id === 'pppi' || oc.id === 'ethen') return Math.max(0, piOverlapFactor(twist()));
      return 1;
    }

    function drawBond(W: number, H: number): void {
      const g = surface.g;
      const t = th();
      const oc = overlapCase();
      const wide = wideOf(W, H);
      hits = [];
      const lines: Line[] = [{ text: oc.text[lang()] }];
      const twistable = oc.id === 'pppi' || oc.id === 'ethen';
      const extra = twistable || oc.id === 'ss';
      // Handy: Die Zeichnung gibt so viel Höhe ab, dass Text, Balken und Tabelle passen.
      // Zeile zum π-Anteil: lieber am Gedankenstrich umbrechen als die Rechnung weglassen
      const shareText = tx(`π-Anteil ≈ ${piEnergy(2)} kJ/mol (612 − 348) – schwächer als\u00a0σ`, `π share ≈ ${piEnergy(2)} kJ/mol (612 − 348) – weaker than σ`);
      const shareW = (wide ? W - W * 0.56 - 30 : W - 16) - 24;
      const share = splitLines(shareText, shareW, `600 11.5px ${t.font}`).length > 1 ? shareText.split(/ (?=–)/) : [shareText];
      const tableH = 122 + (share.length - 1) * 15;
      const need = cardNeed(W - 16, lines) + 56 + (extra ? 22 : 0) + 12 + tableH;
      const areaH = wide ? H - 16 : Math.max(H * 0.38, Math.min(H * 0.48, H - 26 - need));
      const area: Rect = wide ? { x: 8, y: 8, w: W * 0.56, h: H - 16 } : { x: 8, y: 8, w: W - 16, h: areaH };
      dragAreas = [area];
      stage(area);
      bondScene(area);
      label(oc.name[lang()], area.x + 14, area.y + 28, { size: 16, color: t.text, weight: 700 });
      if (oc.example) formula(`${tx('Beispiel', 'Example')}: ${oc.example}`, area.x + 14, area.y + 48, { size: 12, weight: 500, color: t.muted });
      signLegend(area.x + 14, area.y + area.h - 16);
      rotButtons(area);

      const right: Rect = wide ? { x: area.x + area.w + 14, y: 8, w: W - area.w - 30, h: H - 16 } : { x: 8, y: area.y + area.h + 10, w: W - 16, h: H - area.h - 26 };
      const b1 = card({ x: right.x, y: right.y, w: right.w, h: wide ? right.h * 0.5 : right.h }, oc.kind === 'pi' ? tx('π-Bindung', 'π bond') : oc.kind === 'sigma' ? tx('σ-Bindung', 'σ bond') : tx('σ- und π-Bindung', 'σ and π bonds'), lines, oc.kind === 'pi' ? t.series[3] : t.series[0]);
      // Balken: Überlappung
      let y = b1 + 22;
      const ov = overlapValue();
      label(`${tx('Überlappung', 'Overlap')}: ${Math.round(ov * 100)} %`, right.x + 4, y, { size: 12.5, color: t.text, weight: 700 });
      y += 8;
      g.save();
      g.fillStyle = withAlpha(t.text, 0.08);
      roundRect(g, right.x + 4, y, right.w - 8, 14, 7);
      g.fill();
      g.fillStyle = oc.kind === 'pi' || oc.id === 'ethen' ? t.series[3]! : posColor();
      if (ov > 0.005) {
        roundRect(g, right.x + 4, y, (right.w - 8) * ov, 14, 7);
        g.fill();
      }
      g.restore();
      y += 14; // Unterkante des Balkens
      if (twistable) {
        y += 22;
        label(
          twist() >= 89.5
            ? tx('Bei 90° überlappen die p-Orbitale nicht mehr: Die π-Bindung ist gebrochen.', 'At 90° the p orbitals no longer overlap: the π bond is broken.')
            : tx(`Verdrillt um ${Math.round(twist())}°: Überlappung ∝ cos φ`, `Twisted by ${Math.round(twist())}°: overlap ∝ cos φ`),
          right.x + 4,
          y,
          { size: 11.5, color: twist() >= 89.5 ? t.series[1] : t.muted, maxW: right.w - 8, alt: [tx('90°: π-Bindung gebrochen', '90°: π bond broken')] },
        );
      } else if (oc.id === 'ss') {
        y += 22;
        label(tx(`Überlappungsintegral 1s–1s bei 74 pm (1,4 a₀): S ≈ ${fmt(overlap1s(1.4), 2)}`, `Overlap integral 1s–1s at 74 pm (1.4 a₀): S ≈ ${fmt(overlap1s(1.4), 2)}`), right.x + 4, y, {
          size: 11.5,
          maxW: right.w - 8,
          alt: [tx(`Überlappung 1s–1s bei 74 pm: S ≈ ${fmt(overlap1s(1.4), 2)}`, `Overlap 1s–1s at 74 pm: S ≈ ${fmt(overlap1s(1.4), 2)}`), tx(`Überlappung S ≈ ${fmt(overlap1s(1.4), 2)}`, `Overlap S ≈ ${fmt(overlap1s(1.4), 2)}`)],
        });
      }
      // Tabelle C–C, C=C, C≡C
      y += 12;
      if (right.y + right.h - y >= tableH) {
        const rows: [string, 1 | 2 | 3][] = [
          ['C–C', 1],
          ['C=C', 2],
          ['C≡C', 3],
        ];
        drawCard(g, { x: right.x, y, w: right.w, h: tableH }, t);
        const x = right.x + 12;
        const cw = (right.w - 24) / 4;
        y += 24;
        const heads = [tx('Bindung', 'Bond'), tx('Länge', 'Length'), tx('Enthalpie', 'Enthalpy'), 'σ + π'];
        heads.forEach((h, i) => label(h, x + i * cw, y, { size: 11.5, color: t.muted, weight: 700 }));
        y += 20;
        for (const [name, order] of rows) {
          const b = carbonBond(order);
          const hl = (oc.id === 'ethen' && order === 2) || (oc.id === 'ethin' && order === 3);
          const col = hl ? t.text : t.muted;
          label(name, x, y, { size: 12, color: col, weight: hl ? 700 : 500 });
          label(`${b.length} pm`, x + cw, y, { size: 12, color: col, weight: hl ? 700 : 500 });
          label(`${b.enthalpy} kJ/mol`, x + 2 * cw, y, { size: 12, color: col, weight: hl ? 700 : 500 });
          label(order === 1 ? '1 σ' : order === 2 ? '1 σ + 1 π' : '1 σ + 2 π', x + 3 * cw, y, { size: 12, color: col, weight: hl ? 700 : 500 });
          y += 19;
        }
        share.forEach((part, i) => label(part, x, y + 5 + i * 15, { size: 11.5, color: t.series[3] }));
      }
    }

    /* -------------------------------------------------------------- */
    /* Ansicht: MO-Schema                                              */
    /* -------------------------------------------------------------- */

    const diatomic = () => DIATOMICS[p.dm as DiatomicId] ?? DIATOMICS.o2;

    /** schematische Energie der MOs und AOs (relativ) */
    function moEnergy(id: MoId, late: boolean): number {
      const early: Record<MoId, number> = { sigma1s: -1.2, 'sigma1s*': 1.2, sigma2s: -1, 'sigma2s*': 0.7, pi2p: 2.15, sigma2p: 2.6, 'pi2p*': 3.75, 'sigma2p*': 4.6 };
      const lateE: Record<MoId, number> = { ...early, sigma2p: 2.0, pi2p: 2.5 };
      return (late ? lateE : early)[id];
    }

    function drawMoDiagram(r: Rect): void {
      const g = surface.g;
      const t = th();
      const d = diatomic();
      const n1 = d.z <= 2;
      const late = d.z >= 8;
      const order = moOrder(d);
      const fill = moFilling(d);
      const sum = moSummary(d);
      const es = n1 ? [-1.6, 1.6] : [-1.3, 5.0];
      const top = r.y + 34;
      const bottom = r.y + r.h - 26;
      const Y = (e: number) => bottom - ((e - es[0]!) / (es[1]! - es[0]!)) * (bottom - top);
      const size = Math.max(18, Math.min(28, r.w / 16, (bottom - top) / 10));
      // Atomspalten: am schmalen Bild so weit innen, dass „2p“ neben den Kästchen ganz zu sehen ist
      const inset = Math.max(r.w * 0.14, (n1 ? 0.5 : 1.5) * size + 36);
      const xA = r.x + inset;
      const xM = r.x + r.w * 0.5;
      const xB = r.x + r.w - inset;
      label(tx(`Atom ${d.element}`, `atom ${d.element}`), xA, r.y + 18, { size: 12, align: 'center', color: t.text, weight: 700 });
      label(tx('Molekül', 'molecule'), xM, r.y + 18, { size: 12, align: 'center', color: t.text, weight: 700 });
      label(tx(`Atom ${d.element}`, `atom ${d.element}`), xB, r.y + 18, { size: 12, align: 'center', color: t.text, weight: 700 });
      // AO-Besetzung (neutrale Atome)
      const v = n1 ? d.z : d.z - 2;
      const aoLevels: { id: string; e: number; boxes: number[] }[] = n1
        ? [{ id: '1s', e: 0, boxes: hundBoxes(v, 1) }]
        : [
            { id: '2s', e: 0, boxes: hundBoxes(Math.min(2, v), 1) },
            { id: '2p', e: 3.1, boxes: hundBoxes(Math.max(0, v - 2), 3) },
          ];
      const moPos = new Map<MoId, { x: number; y: number; w: number }>();
      for (const f of fill) {
        const deg = MO_DEF[f.id].degeneracy;
        const w = deg * size;
        moPos.set(f.id, { x: xM - w / 2, y: Y(moEnergy(f.id, late)) - size / 2, w });
      }
      // Mindestabstand: eng benachbarte Niveaus (π2p und σ2p) auseinanderrücken, Reihenfolge bleibt
      const stack = [...moPos.values()].sort((a, b) => a.y - b.y);
      for (let i = 1; i < stack.length; i++) {
        const lack = size + 4 - (stack[i]!.y - stack[i - 1]!.y);
        if (lack > 0) {
          stack[i - 1]!.y -= lack / 2;
          stack[i]!.y += lack / 2;
        }
      }
      // Verbindungslinien AO → MO
      g.save();
      g.strokeStyle = withAlpha(t.text, 0.3);
      g.setLineDash([4, 4]);
      g.lineWidth = 1;
      for (const ao of aoLevels) {
        const targets = order.filter((id) => (ao.id === '1s' ? true : ao.id === '2s' ? id.startsWith('sigma2s') : !id.startsWith('sigma2s')));
        const wA = ao.boxes.length * size;
        for (const id of targets) {
          const mp = moPos.get(id)!;
          const ya = Y(ao.e);
          g.beginPath();
          g.moveTo(xA + wA / 2 + 2, ya);
          g.lineTo(mp.x - 4, mp.y + size / 2);
          g.moveTo(xB - wA / 2 - 2, ya);
          g.lineTo(mp.x + mp.w + 4, mp.y + size / 2);
          g.stroke();
        }
      }
      g.restore();
      // Farbe der Bühne, damit die gestrichelten Linien unter Kästchen und Beschriftungen enden
      const ground = mixColor(t.bg, t.text, t.dark ? 0.04 : 0.025);
      const cover = (x: number, y: number, w: number, h: number) => {
        g.save();
        g.fillStyle = ground;
        g.fillRect(x, y, w, h);
        g.restore();
      };
      const tagged = (text: string, x: number, y: number, o: { size: number; color: string; align?: CanvasTextAlign }) => {
        g.save();
        g.font = `700 ${o.size}px ${t.font}`;
        const w = g.measureText(text).width;
        g.restore();
        cover((o.align === 'right' ? x - w : x) - 3, y - o.size, w + 6, o.size + 4);
        label(text, x, y, { ...o, weight: 700 });
      };
      const style = { size, theme: t, arrow: t.text };
      for (const ao of aoLevels) {
        const wA = ao.boxes.length * size;
        drawBoxes(g, xA - wA / 2, Y(ao.e) - size / 2, ao.boxes, style);
        drawBoxes(g, xB - wA / 2, Y(ao.e) - size / 2, ao.boxes, style);
        label(ao.id, xA - wA / 2 - 6, Y(ao.e) + 4, { size: 11.5, align: 'right', color: t.text });
        label(ao.id, xB + wA / 2 + 6, Y(ao.e) + 4, { size: 11.5, color: t.text });
      }
      for (const f of fill) {
        const mp = moPos.get(f.id)!;
        const def = MO_DEF[f.id];
        cover(mp.x, mp.y, mp.w, size);
        drawBoxes(g, mp.x, mp.y, f.boxes, { ...style, fill: def.bonding ? withAlpha(posColor(), t.dark ? 0.16 : 0.08) : withAlpha(negColor(), t.dark ? 0.16 : 0.08) });
        tagged(def.label, mp.x - 8, mp.y + size / 2 + 4, { size: 12, align: 'right', color: def.bonding ? posColor() : negColor() });
        const tags: string[] = [];
        if (sum.homo === f.id) tags.push('HOMO');
        if (sum.lumo === f.id) tags.push('LUMO');
        if (tags.length) tagged(tags.join(' / '), mp.x + mp.w + 8, mp.y + size / 2 + 4, { size: 11, color: t.series[3]! });
      }
      label(tx('E', 'E'), r.x + 8, top - 6, { size: 11.5 });
      g.save();
      g.strokeStyle = withAlpha(t.text, 0.45);
      g.beginPath();
      g.moveTo(r.x + 10, bottom);
      g.lineTo(r.x + 10, top);
      g.stroke();
      g.restore();
      if (!n1) label(tx('1s-Elektronen (Kern) nicht gezeigt', '1s electrons (core) not shown'), r.x + r.w / 2, r.y + r.h - 6, { size: 12, align: 'center' });
      if (d.charge !== 0)
        label(
          tx(`Ladung ${chargeSup(d.charge)}: ${moElectrons(d)} Elektronen im Schema`, `charge ${chargeSup(d.charge)}: ${moElectrons(d)} electrons in the diagram`),
          r.x + r.w / 2,
          r.y + r.h - (n1 ? 6 : 20),
          { size: 12, align: 'center', color: t.series[3] },
        );
    }

    /** ψ+ und ψ− entlang der Achse (Modell aus zwei 1s-Orbitalen) */
    function drawMoProfile(r: Rect): void {
      const g = surface.g;
      const t = th();
      const R = 1.4;
      const xs = 4;
      const X = (x: number) => r.x + ((x + xs) / (2 * xs)) * r.w;
      const half = r.h / 2;
      const rows: [1 | -1, string, string][] = [
        [1, tx('bindend: ψ_A + ψ_B', 'bonding: ψ_A + ψ_B'), posColor()],
        [-1, tx('antibindend: ψ_A − ψ_B', 'antibonding: ψ_A − ψ_B'), negColor()],
      ];
      rows.forEach(([sg, name, col], row) => {
        // Jede Zeile hat oben 18 px für die Beschriftung, darunter den Graphen.
        const top = r.y + half * row + 18;
        const ph = half - 24;
        // bindend: nur positive Werte → Grundlinie unten; antibindend: Grundlinie in der Mitte
        const base = sg === 1 ? top + ph : top + ph / 2;
        const amp = sg === 1 ? ph * 0.92 : (ph / 2) * 0.92;
        let maxV = 0;
        for (let i = 0; i <= 160; i++) maxV = Math.max(maxV, Math.abs(moProfile(-xs + (i / 160) * 2 * xs, R, sg)));
        const Y = (v: number) => base - v * amp;
        g.save();
        g.strokeStyle = withAlpha(t.text, 0.3);
        g.beginPath();
        g.moveTo(r.x, base);
        g.lineTo(r.x + r.w, base);
        g.stroke();
        // Dichte (ψ²) als Fläche
        g.fillStyle = withAlpha(col, t.dark ? 0.25 : 0.15);
        g.beginPath();
        g.moveTo(X(-xs), base);
        for (let i = 0; i <= 160; i++) {
          const x = -xs + (i / 160) * 2 * xs;
          const v = moProfile(x, R, sg) / maxV;
          g.lineTo(X(x), Y(v * v));
        }
        g.lineTo(X(xs), base);
        g.closePath();
        g.fill();
        g.strokeStyle = col;
        g.lineWidth = 2;
        g.beginPath();
        for (let i = 0; i <= 160; i++) {
          const x = -xs + (i / 160) * 2 * xs;
          const v = moProfile(x, R, sg) / maxV;
          if (i === 0) g.moveTo(X(x), Y(v));
          else g.lineTo(X(x), Y(v));
        }
        g.stroke();
        g.restore();
        for (const k of [-R / 2, R / 2]) {
          g.save();
          g.fillStyle = t.text;
          g.beginPath();
          g.arc(X(k), base, 3, 0, Math.PI * 2);
          g.fill();
          g.restore();
        }
        if (sg === -1) {
          // Knotenebene als Strich; Beschriftung links unter der Grundlinie, wo nichts gezeichnet ist
          g.save();
          g.strokeStyle = withAlpha(t.text, 0.55);
          g.setLineDash([4, 3]);
          g.beginPath();
          g.moveTo(X(0), base - ph * 0.3);
          g.lineTo(X(0), base + ph * 0.42);
          g.stroke();
          g.restore();
          label(tx('Knotenebene', 'nodal plane'), X(0) - 6, base + ph * 0.42, { size: 12, color: t.muted, align: 'right' });
        }
        formula(name, r.x, top - 5, { size: 11, weight: 600, color: col });
      });
    }

    function drawMo(W: number, H: number): void {
      const t = th();
      const d = diatomic();
      const sum = moSummary(d);
      const wide = wideOf(W, H);
      hits = [];
      dragAreas = [];
      const lines: Line[] = [
        {
          text: tx(
            `Bindungsordnung = (${sum.bonding} − ${sum.antibonding}) / 2 = ${fmt(sum.bondOrder, sum.bondOrder % 1 ? 1 : 0)}`,
            `bond order = (${sum.bonding} − ${sum.antibonding}) / 2 = ${fmt(sum.bondOrder, sum.bondOrder % 1 ? 1 : 0)}`,
          ),
          bold: true,
          size: 13,
        },
        {
          text: sum.paramagnetic
            ? tx(`${sum.unpaired} ungepaarte${sum.unpaired === 1 ? 's' : ''} Elektron${sum.unpaired === 1 ? '' : 'en'}: paramagnetisch`, `${sum.unpaired} unpaired electron${sum.unpaired === 1 ? '' : 's'}: paramagnetic`)
            : tx('alle Elektronen gepaart: diamagnetisch', 'all electrons paired: diamagnetic'),
          swatch: sum.paramagnetic ? t.series[3] : t.series[2],
        },
        {
          text: `HOMO: ${sum.homo ? MO_DEF[sum.homo].label : '—'} · LUMO: ${sum.lumo ? MO_DEF[sum.lumo].label : tx('— (nicht im Schema)', '— (not in the diagram)')}`,
        },
      ];
      if (d.length) lines.push({ text: `${tx('Bindungslänge', 'Bond length')}: ${d.length} pm${d.enthalpy ? ` · ${tx('Bindungsenthalpie', 'bond enthalpy')}: ${d.enthalpy} kJ/mol` : ''}` });
      lines.push({ text: d.note[lang()], color: t.muted });
      const areaH = wide ? H - 16 : Math.max(H * 0.48, Math.min(H * 0.56, H - 26 - cardNeed(W - 16, lines)));
      const area: Rect = wide ? { x: 8, y: 8, w: W * 0.56, h: H - 16 } : { x: 8, y: 8, w: W - 16, h: areaH };
      stage(area);
      drawMoDiagram({ x: area.x + 4, y: area.y + 4, w: area.w - 8, h: area.h - 8 });
      const right: Rect = wide ? { x: area.x + area.w + 14, y: 8, w: W - area.w - 30, h: H - 16 } : { x: 8, y: area.y + area.h + 10, w: W - 16, h: H - area.h - 26 };
      const b1 = card({ x: right.x, y: right.y, w: right.w, h: wide ? right.h * 0.6 : right.h }, `${plain(d.formula)} · ${tx('Molekülorbitale', 'molecular orbitals')}`, lines, t.series[0]);
      const rest = right.y + right.h - b1 - 10;
      if (rest > 110) {
        label(tx('Zwei 1s-Orbitale kombiniert (Kurve ψ, Fläche ψ²):', 'Two 1s orbitals combined (curve ψ, area ψ²):'), right.x + 4, b1 + 24, { size: 11.5 });
        drawMoProfile({ x: right.x + 4, y: b1 + 36, w: right.w - 8, h: rest - 34 });
      }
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
      hits = [];
      dragAreas = [];
      sheet.draw(W, H, {
        n: p.qn,
        advanced: task.level !== 1,
        note: task.predict ? tx('erst vermuten', 'predict first') : undefined,
        question: task.text[lang()],
        choices: task.choices?.map((c) => c[lang()]),
        answer: String(p.qa ?? ''),
        badInput,
        verdict,
        tries,
        solution: task.solution[lang()],
        score,
      });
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
      } else if (parts[0] === 'box') {
        const i = Number(parts[1]);
        const st = selfState();
        st[i] = nextBoxState(st[i] ?? 0);
        ctx.set({ bs: encodeBoxes(st) });
      } else if (parts[0] === 'step') {
        ctx.set({ st: Number(parts[1]) });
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
      for (const k of ['typ', 'knoten', 'rmp', 'conf', 'kurz', 'unp', 'regel', 'hyb', 'winkel', 'ueb', 'bo', 'mag', 'homo', 'score']) show(k, null);
      if (m === 'orbitale') {
        const o = orbital();
        show('typ', `${plainLabel(o)} (n = ${o.n}, l = ${o.l})`);
        show('knoten', `${radialNodeCount(o.n, o.l)} / ${o.l}`);
        const rm = mostProbableRadius(o.n, o.l);
        show('rmp', `${fmt(rm, 1)} a₀ ≈ ${Math.round(rm * BOHR_PM)} pm`);
      } else if (m === 'besetzung') {
        const z = zVal();
        const q = qVal();
        const c = ionCounts(z, q);
        show('conf', configText(c));
        show('kurz', shortConfig(c));
        show('unp', String(unpairedCount(z, q)));
        if (q === 0) show('regel', RULE_NAME[stepInfo(z).rule]![lang()]);
      } else if (m === 'selbst') {
        show('conf', configText(levelCounts(selfState())) || '—');
        if (issues) show('regel', issues.length === 0 ? tx('alle erfüllt', 'all satisfied') : tx(`${issues.length} Hinweis(e)`, `${issues.length} hint(s)`));
      } else if (m === 'hybrid') {
        const mol = molecule();
        show('hyb', `${HYBRID_NAMES[mol.type]} (${Math.round(S_SHARE[mol.type] * 100)} % s)`);
        show('winkel', `${fmt(mol.angle, mol.angle % 1 ? 1 : 0)}° (${tx('Modell', 'model')} ${fmt(HYBRID_ANGLE[mol.type], HYBRID_ANGLE[mol.type] % 1 ? 1 : 0)}°)`);
      } else if (m === 'bindung') {
        show('ueb', `${Math.round(overlapValue() * 100)} %`);
      } else if (m === 'mo') {
        const sum = moSummary(diatomic());
        show('bo', fmt(sum.bondOrder, sum.bondOrder % 1 ? 1 : 0));
        show('mag', sum.paramagnetic ? tx(`paramagnetisch (${sum.unpaired} ungepaart)`, `paramagnetic (${sum.unpaired} unpaired)`) : tx('diamagnetisch', 'diamagnetic'));
        show('homo', `${sum.homo ? MO_DEF[sum.homo].label : '—'} / ${sum.lumo ? MO_DEF[sum.lumo].label : '—'}`);
      } else show('score', `${score.right} / ${score.all}`);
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
        if (fresh || changed.has('bs') || changed.has('z') || changed.has('q')) issues = null;
        if (fresh) {
          yaw = YAW0;
          pitch = PITCH0;
        }
        const m = mode();
        const key = { orbitale: 'canvasOrb', besetzung: 'canvasFill', selbst: 'canvasSelf', hybrid: 'canvasHybrid', bindung: 'canvasBond', mo: 'canvasMo', ueben: 'canvasQuiz' }[m];
        surface.canvas.setAttribute('aria-label', ctx.t(key));
        updateReadouts();
      },
      action(id) {
        if (id === 'check') runCheck();
        else if (id === 'task') {
          ctx.set({ qn: p.qn >= 999 ? 1 : p.qn + 1, qa: '' });
          return;
        } else if (id === 'view') {
          yaw = YAW0;
          pitch = PITCH0;
        } else if (id === 'eplus') {
          ctx.set({ z: Math.min(Z_MAX, zVal() + 1), q: 0 });
          return;
        } else if (id === 'eminus') {
          ctx.set({ z: Math.max(1, zVal() - 1), q: 0 });
          return;
        } else if (id === 'stfwd') {
          ctx.set({ st: stepVal() >= 4 ? 1 : stepVal() + 1 });
          return;
        } else if (id === 'stback') {
          ctx.set({ st: Math.max(1, stepVal() - 1) });
          return;
        } else if (id === 'bscheck') {
          issues = checkBoxes(selfState(), zVal(), qVal());
          ctx.announce(issues.length === 0 ? tx('Richtig!', 'Correct!') : issues[0]!.text[lang()]);
        } else if (id === 'bsclear') {
          ctx.set({ bs: '' });
          return;
        } else if (id === 'bssolve') {
          ctx.set({ bs: encodeBoxes(groundBoxes(zVal(), qVal())) });
          return;
        }
        updateReadouts();
        ctx.requestRender();
      },
      tick(dt) {
        const d = Math.min(dt, 0.05);
        const m = mode();
        if (ANIMATED.includes(m) && !drag) yaw += SPIN * d;
        else if (!ANIMATED.includes(m)) ctx.clock.pause();
      },
      render() {
        refreshColors();
        const W = surface.width;
        const H = surface.height;
        surface.begin();
        if (mode() !== 'ueben') sheet.leave();
        const m = mode();
        if (m === 'orbitale') drawOrbitals(W, H);
        else if (m === 'besetzung') drawFilling(W, H);
        else if (m === 'selbst') drawSelf(W, H);
        else if (m === 'hybrid') drawHybrid(W, H);
        else if (m === 'bindung') drawBond(W, H);
        else if (m === 'mo') drawMo(W, H);
        else drawQuiz(W, H);
        if (m !== 'ueben') keyTargets();
      },
      destroy: () => surface.destroy(),
    };
  },
});

/** Formel ohne Unterstriche, z. B. für Auswahllisten: „CH₄“, „O₂²⁻“ */
function plain(f: string): string {
  return f.replace(/_(\d+)/g, (_, d: string) => d.replace(/\d/g, (x) => '₀₁₂₃₄₅₆₇₈₉'[Number(x)]!));
}

