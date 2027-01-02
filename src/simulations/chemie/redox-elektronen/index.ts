import { defineSimulation, drawCard, prefersReducedMotion, roundRect, Surface, TaskSheet, TapTarget, withAlpha, type KeyTarget, type Rect } from '../../../sim-core';
import {
  aqueousColor,
  drawLabBench,
  drawLabelPill,
  equationText,
  formulaText,
  metalSurfaceColor,
  mixColor,
  parseEquation,
  readAtomColors,
  redoxRoleColors,
  type AtomColors,
  type ChemTheme,
} from '../../../sim-core/chem';
import { chargeSup, drawBeakerWithStrip, drawCurvedArrow, drawElectron, drawExperiment, drawShellAtom, drawStepButton, drawSulfate } from './draw';
import {
  ANION_NAMES,
  buildScene,
  checkTask,
  electronBalance,
  factors,
  halfOx,
  halfRed,
  ionEq,
  makeTask,
  nonmetalFormula,
  oldOxidation,
  PAIR_IDS,
  PAIRS,
  radiusOf,
  REACTION_IDS,
  REACTIONS,
  saltEquations,
  saltExtent,
  SALT_IDS,
  SALTS,
  sceneAt,
  sceneBounds,
  stageName,
  totalEq,
  totalEqWith,
  ZOOM,
  ZOOM_EVENTS,
  zoomAt,
  type PairId,
  type Reaction,
  type ReactionId,
  type RedoxTask,
  type SaltId,
  type Scene,
} from './model';

const L = (de: string, en: string) => ({ de, en });

type Mode = 'reaktion' | 'ausgleich' | 'loesung' | 'vergleich' | 'ueben';
type Hit = { id: string; rect: Rect; label: string };
type Line = { text: string; color?: string; bold?: boolean; swatch?: string };

/** Szenenfortschritt je Sekunde beim Abspielen */
const STAGE_SPEED = 0.42;
/** Minuten je Sekunde beim Abspielen der Salzlösung */
const MIN_SPEED = 1.2;
const MAX_MIN = 30;
const MAX_FACTOR = 6;

/** Kurznamen der Reaktionen für die Auswahl */
const REACTION_LABEL: Readonly<Record<ReactionId, { de: string; en: string }>> = {
  'na-cl': L('Natrium + Chlor', 'Sodium + chlorine'),
  'na-o': L('Natrium + Sauerstoff', 'Sodium + oxygen'),
  'mg-o': L('Magnesium + Sauerstoff', 'Magnesium + oxygen'),
  'mg-cl': L('Magnesium + Chlor', 'Magnesium + chlorine'),
  'al-o': L('Aluminium + Sauerstoff', 'Aluminium + oxygen'),
  'fe-s': L('Eisen + Schwefel', 'Iron + sulfur'),
  'fe-cl': L('Eisen + Chlor', 'Iron + chlorine'),
  'cu-o': L('Kupfer + Sauerstoff', 'Copper + oxygen'),
  'zn-s': L('Zink + Schwefel', 'Zinc + sulfur'),
};

const PAIR_LABEL: Readonly<Record<PairId, { de: string; en: string }>> = {
  mg: L('Magnesium mit O₂ und Cl₂', 'Magnesium with O₂ and Cl₂'),
  na: L('Natrium mit O₂ und Cl₂', 'Sodium with O₂ and Cl₂'),
  fe: L('Eisen mit S und Cl₂', 'Iron with S and Cl₂'),
};

export default defineSimulation({
  id: 'redox-elektronen',
  animated: true,
  animatedIf: (v) => v.mode === 'reaktion' || v.mode === 'loesung' || v.mode === 'vergleich',
  layout: { aspect: 1.55, aspectNarrow: 0.6 },
  // Foto des Bunsenbrenners (Runde 18); das Luftloch und die Flamme bleiben gezeichnet
  images: {
    bunsenbrenner: 'bunsenbrenner.webp',
    bench: 'labortisch.webp',
    naCl: 'natrium-chlor.webp',
  },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'reaktion', label: L('Reaktion', 'Reaction') },
        { value: 'ausgleich', label: L('Ausgleichen', 'Balancing') },
        { value: 'loesung', label: L('Metall in Salzlösung', 'Metal in salt solution') },
        { value: 'vergleich', label: L('Vergleich', 'Comparison') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'reaktion',
    },
    {
      key: 'r',
      type: 'choice',
      label: L('Reaktion', 'Reaction'),
      options: REACTION_IDS.map((id) => ({ value: id, label: REACTION_LABEL[id] })),
      default: 'na-cl',
      visibleIf: (v) => v.mode === 'reaktion' || v.mode === 'ausgleich',
    },
    {
      key: 'st',
      type: 'number',
      label: L('Fortschritt', 'Progress'),
      min: 0,
      max: 2,
      step: 0.1,
      default: 0,
      help: L('0: Ausgangsstoffe, 1: Elektronen übergegangen, 2: Ionengitter. Oder abspielen.', '0: reactants, 1: electrons transferred, 2: ionic lattice. Or press play.'),
      visibleIf: (v) => v.mode === 'reaktion' || v.mode === 'vergleich',
    },
    {
      key: 'ae',
      type: 'boolean',
      label: L('Außenelektronen zeigen', 'Show outer electrons'),
      default: true,
      visibleIf: (v) => v.mode === 'reaktion' || v.mode === 'vergleich',
    },
    {
      key: 'fo',
      type: 'number',
      label: L('Faktor der Oxidation', 'Factor of the oxidation'),
      min: 1,
      max: MAX_FACTOR,
      step: 1,
      default: 1,
      help: L('Oder im Bild auf − und + tippen.', 'Or tap − and + in the picture.'),
      visibleIf: (v) => v.mode === 'ausgleich',
    },
    { key: 'fr', type: 'number', label: L('Faktor der Reduktion', 'Factor of the reduction'), min: 1, max: MAX_FACTOR, step: 1, default: 1, visibleIf: (v) => v.mode === 'ausgleich' },
    {
      key: 'sl',
      type: 'choice',
      label: L('Versuch', 'Experiment'),
      options: SALT_IDS.map((id) => ({ value: id, label: SALTS[id].name })),
      default: 'zn-cu',
      visibleIf: (v) => v.mode === 'loesung',
    },
    { key: 'min', type: 'number', label: L('Zeit', 'Time'), unit: 'min', min: 0, max: MAX_MIN, step: 1, default: 0, visibleIf: (v) => v.mode === 'loesung' },
    {
      key: 'vp',
      type: 'choice',
      label: L('Vergleich', 'Comparison'),
      options: PAIR_IDS.map((id) => ({ value: id, label: PAIR_LABEL[id] })),
      default: 'mg',
      visibleIf: (v) => v.mode === 'vergleich',
    },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 12, placeholder: L('Zahl oder Nummer', 'number'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  actions: [
    { id: 'start', label: L('Von vorn', 'From the start'), primary: true, visibleIf: (v) => v.mode === 'reaktion' || v.mode === 'vergleich' || v.mode === 'loesung' },
    { id: 'kgv', label: L('Faktoren ausrechnen', 'Work out the factors'), primary: true, visibleIf: (v) => v.mode === 'ausgleich' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'next', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v: { readonly mode?: unknown }) =>
    v.mode === 'reaktion'
      ? L('Abspielen: Die Elektronen gehen vom Metall zum Nichtmetall. Tippe ein Teilchen an.', 'Play: the electrons move from the metal to the non-metal. Tap a particle.')
      : v.mode === 'ausgleich'
        ? L('Tippe auf − und +, bis gleich viele Elektronen abgegeben wie aufgenommen werden.', 'Tap − and + until as many electrons are given off as taken up.')
        : v.mode === 'loesung'
          ? L(
              'Abspielen: Die Zeit läuft, der Belag wächst. Der Ausschnitt zeigt die Oberfläche auf Teilchenebene.',
              'Play: time runs, the coating grows. The close-up shows the surface at particle level.',
            )
          : v.mode === 'vergleich'
            ? L('Zwei Reaktionen desselben Metalls: Ist beides eine Oxidation?', 'Two reactions of the same metal: are both oxidations?')
            : L('Gib die Zahl bzw. die Nummer der richtigen Antwort ein.', 'Enter the number or the number of the right answer.'),
  readouts: [
    { key: 'ox', label: L('Oxidation', 'Oxidation'), spoiler: true },
    { key: 'red', label: L('Reduktion', 'Reduction'), spoiler: true },
    { key: 'ges', label: L('Redoxreaktion', 'Redox reaction'), spoiler: true },
    { key: 'eu', label: L('Elektronen übertragen', 'Electrons transferred') },
    { key: 'bil', label: L('abgegeben / aufgenommen', 'given off / taken up') },
    { key: 'zeit', label: L('Zeit', 'Time') },
    { key: 'belag', label: L('Umsatz (anschaulich)', 'Conversion (illustrative)') },
    { key: 'score', label: L('Punkte', 'Score') },
  ],
  presets: [
    { id: 'nacl', label: L('Natrium und Chlor', 'Sodium and chlorine'), values: { mode: 'reaktion', r: 'na-cl', st: 0, ae: true } },
    { id: 'mgo', label: L('Magnesium verbrennt', 'Magnesium burns'), values: { mode: 'reaktion', r: 'mg-o', st: 0, ae: true } },
    { id: 'fes', label: L('Eisen und Schwefel', 'Iron and sulfur'), values: { mode: 'reaktion', r: 'fe-s', st: 0, ae: true } },
    { id: 'alo', label: L('Aluminiumoxid: Elektronen ausgleichen', 'Aluminium oxide: balance the electrons'), values: { mode: 'ausgleich', r: 'al-o', fo: 4, fr: 3 } },
    { id: 'falsch', label: L('Faktoren noch falsch', 'Factors still wrong'), values: { mode: 'ausgleich', r: 'al-o', fo: 1, fr: 1 } },
    { id: 'fecl', label: L('Eisen und Chlor ausgleichen', 'Balance iron and chlorine'), values: { mode: 'ausgleich', r: 'fe-cl', fo: 1, fr: 1 } },
    { id: 'zncu', label: L('Zink in Kupfersulfatlösung', 'Zinc in copper sulfate solution'), values: { mode: 'loesung', sl: 'zn-cu', min: 0 } },
    { id: 'fecu', label: L('Eisennagel in Kupfersulfatlösung', 'Iron nail in copper sulfate solution'), values: { mode: 'loesung', sl: 'fe-cu', min: 20 } },
    { id: 'cuzn', label: L('Kupfer in Zinksulfatlösung', 'Copper in zinc sulfate solution'), values: { mode: 'loesung', sl: 'cu-zn', min: 20 } },
    { id: 'vgl', label: L('Magnesium mit Sauerstoff und mit Chlor', 'Magnesium with oxygen and with chlorine'), values: { mode: 'vergleich', vp: 'mg', st: 2, ae: true } },
    { id: 'ueben', label: L('Üben', 'Practice'), values: { mode: 'ueben', qn: 1, qa: '' } },
  ],
  strings: {
    de: {
      canvas: 'Redoxreaktion als Elektronenübergang',
      canvasReaktion: 'Atome eines Metalls und eines Nichtmetalls, Elektronen wandern vom Metall zum Nichtmetall, daneben der Versuch und die Teilgleichungen',
      canvasAusgleich: 'Teilgleichungen der Oxidation und Reduktion mit Faktoren, abgegebene und aufgenommene Elektronen als Punkte und eine Waage',
      canvasLoesung: 'Becherglas mit Metallblech in einer Salzlösung und ein Ausschnitt der Metalloberfläche mit Ionen und Elektronen',
      canvasVergleich: 'Zwei Reaktionen desselben Metalls nebeneinander mit Teilgleichungen und altem und erweitertem Redoxbegriff',
      canvasQuiz: 'Übungsaufgabe zu Redoxreaktionen',
    },
    en: {
      canvas: 'Redox reactions as electron transfer',
      canvasReaktion: 'Atoms of a metal and a non-metal, electrons moving from the metal to the non-metal, beside it the experiment and the half-equations',
      canvasAusgleich: 'Half-equations of oxidation and reduction with factors, electrons given off and taken up as dots and a balance',
      canvasLoesung: 'Beaker with a metal sheet in a salt solution and a close-up of the metal surface with ions and electrons',
      canvasVergleich: 'Two reactions of the same metal side by side with half-equations and the old and extended redox concept',
      canvasQuiz: 'Practice task on redox reactions',
    },
  },

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas'));
    const sheet = new TaskSheet(ctx, surface, (i) => ctx.set({ qa: String(i + 1) }));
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
    const rx = (): Reaction => REACTIONS[p.r as ReactionId];
    const roles = () => redoxRoleColors(th());
    const eqText = (ascii: string): string => equationText(parseEquation(ascii));

    let hits: Hit[] = [];
    let time = 0;
    /** Szenenfortschritt 0 … 2 (Ansichten Reaktion und Vergleich) */
    let prog = 0;
    /** Zeit in Minuten (Ansicht Salzlösung) */
    let minutes = 0;
    /** zuletzt angetipptes Teilchen der Szene */
    let picked = -1;
    const scenes = new Map<ReactionId, Scene>();
    const sceneOf = (id: ReactionId): Scene => {
      let sc = scenes.get(id);
      if (!sc) {
        sc = buildScene(REACTIONS[id]);
        scenes.set(id, sc);
      }
      return sc;
    };

    // Aufgaben
    let task: RedoxTask = makeTask(1);
    let verdict: boolean | null = null;
    let tries = 0;
    let badInput = false;
    let score = { right: 0, all: 0 };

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

    /** Schriftgröße, bei der ein Text in maxW passt (höchstens size, mindestens min) */
    function fitSize(text: string, maxW: number, size: number, weight = 600, min = 9): number {
      const g = surface.g;
      g.save();
      g.font = `${weight} ${size}px ${th().font}`;
      const w = g.measureText(text).width;
      g.restore();
      return w <= maxW ? size : Math.max(min, (size * maxW) / w);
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
          if (g.measureText(next).width > maxW && line) {
            out.push(line);
            line = word;
          } else line = next;
        }
        if (line) out.push(line);
      }
      g.restore();
      return out;
    }

    /** Text umbrechen und zeichnen; gibt die nächste freie Zeile zurück */
    function wrap(text: string, x: number, y: number, maxW: number, o: { size?: number; weight?: number; color?: string; lh?: number; maxLines?: number } = {}): number {
      const size = o.size ?? 12;
      const font = `${o.weight ?? 500} ${size}px ${th().font}`;
      const lines = splitLines(text, maxW, font);
      const lh = o.lh ?? size * 1.35;
      const g = surface.g;
      g.save();
      g.font = font;
      g.fillStyle = o.color ?? th().text;
      g.textAlign = 'left';
      g.textBaseline = 'alphabetic';
      lines.slice(0, o.maxLines ?? 99).forEach((ln, i) => g.fillText(ln, x, y + i * lh));
      g.restore();
      return y + Math.min(lines.length, o.maxLines ?? 99) * lh;
    }

    /** Karte mit Titel und Zeilen; gibt die Unterkante zurück */
    function card(r: Rect, title: string, lines: Line[], accent?: string): number {
      const g = surface.g;
      const t = th();
      const pad = 12;
      const font = `500 12px ${t.font}`;
      const rows: (Line & { indent: boolean })[] = [];
      for (const ln of lines) {
        const maxW = r.w - 2 * pad - (ln.swatch ? 16 : 0);
        splitLines(ln.text, maxW, ln.bold ? `700 12px ${t.font}` : font).forEach((part, i) => rows.push({ ...ln, text: part, swatch: i === 0 ? ln.swatch : undefined, indent: !!ln.swatch }));
      }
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
        label(ln.text, x, y, { color: ln.color ?? t.text, weight: ln.bold ? 700 : 500, size: 12 });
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

    /** Plakette links ausgerichtet; gibt ihre Breite zurück */
    function pill(text: string, x: number, cy: number, color: string, size = 11): number {
      const g = surface.g;
      g.save();
      g.font = `700 ${size}px ${th().font}`;
      const w = g.measureText(text).width + size * 1.1;
      g.restore();
      drawLabelPill(g, th(), text, x + w / 2, cy, color, size);
      return w;
    }

    /**
     * Zeile mit Rollen-Plakette, Gleichung (Unicode), optionalem Faktor und einer
     * erklärenden Zeile darunter. Gibt die nächste freie y-Position zurück.
     */
    function eqRow(x: number, y: number, w: number, o: { tag: string; color: string; eq: string; factor?: number | null; note?: string; size?: number; tagW?: number; stack?: boolean }): number {
      const t = th();
      const size = o.size ?? 15;
      const pw = pill(o.tag, x, y, o.color, Math.max(9.5, size * 0.72));
      // gestapelt: Plakette oben, Gleichung darunter (schmale Spalten)
      const ex = o.stack ? x : x + Math.max(pw, o.tagW ?? 0) + 10;
      const ey = o.stack ? y + size * 1.45 : y;
      const chip = o.factor ? `· ${o.factor}` : '';
      const room = x + w - ex - (chip ? 36 : 0);
      const fs = fitSize(o.eq, room, size, 700, 8);
      label(o.eq, ex, ey + fs * 0.36, { color: t.text, size: fs, weight: 700 });
      if (chip) {
        const g = surface.g;
        g.save();
        g.font = `700 ${fs}px ${t.font}`;
        const ew = g.measureText(o.eq).width;
        g.restore();
        label(chip, ex + ew + 10, ey + fs * 0.36, { color: o.color, size: fs, weight: 800 });
      }
      let ny = ey + size * 0.5 + 6;
      if (o.note) ny = wrap(o.note, ex, ny + 10, x + w - ex, { size: Math.max(10.5, size * 0.78), color: t.muted }) - 2;
      return ny + 12;
    }

    /* -------------------------------------------------------------- */
    /* Teilchenszene                                                   */
    /* -------------------------------------------------------------- */

    /** Teilchenszene in ein Rechteck zeichnen; mit taps werden antippbare Teilchen gemeldet */
    function drawScene(sc: Scene, s: number, r: Rect, o: { shells: boolean; taps: boolean; compact?: boolean }): void {
      const g = surface.g;
      const t = th();
      const ro = roles();
      const st = sceneAt(sc, s);
      // Umriss aller Lagen einpassen; wenige Teilchen nicht riesig zeichnen
      const bb = sceneBounds(sc);
      const bw = bb.x1 - bb.x0;
      const bh = bb.y1 - bb.y0;
      const u = Math.min(r.w / bw, r.h / bh, r.h / 6.5, r.w / 10);
      const ox = r.x + (r.w - bw * u) / 2 - bb.x0 * u;
      const oy = r.y + (r.h - bh * u) / 2 - bb.y0 * u;
      const X = (v: number) => ox + v * u;
      const Y = (v: number) => oy + v * u;
      const nM = sc.metals.length;
      // Bindungsstrich in Molekülen, solange keine Elektronen angekommen sind
      if (sc.r.k === 2) {
        for (let k = 0; k + 1 < sc.nonmetals.length; k += 2) {
          const a = st.particles[nM + k]!;
          const b = st.particles[nM + k + 1]!;
          const keep = 1 - Math.max(a.conv, b.conv);
          if (keep <= 0.05) continue;
          g.save();
          g.strokeStyle = withAlpha(t.text, 0.5 * keep);
          g.lineWidth = Math.max(2, u * 0.18);
          g.beginPath();
          g.moveTo(X(a.x), Y(a.y));
          g.lineTo(X(b.x), Y(b.y));
          g.stroke();
          g.restore();
        }
      }
      // Teilchen
      st.particles.forEach((q, i) => {
        const isMetal = q.kind === 'metal';
        const ring = q.conv > 0.05 ? (isMetal ? ro.ox : ro.red) : picked === i ? t.series[4] : undefined;
        drawShellAtom(g, X(q.x), Y(q.y), q.r * u, q.sym, q.charge, {
          colors: colors(),
          theme: t,
          font: t.font,
          shell: o.shells ? q.shell : null,
          emptyShell: o.shells && isMetal && q.shell !== null,
          ring,
        });
        if (o.taps) hits.push({ id: `p:${i}`, rect: { x: X(q.x) - q.r * u, y: Y(q.y) - q.r * u, w: 2 * q.r * u, h: 2 * q.r * u }, label: particleLabel(sc, i, s) });
      });
      // Elektronen unterwegs (bei Nebengruppenmetallen auch die noch nicht abgegebenen)
      const er = Math.max(3, Math.min(5.5, u * 0.26));
      for (const e of st.electrons) {
        const waiting = e.t <= 0.02 && (sc.r.valence === null || !o.shells);
        if (e.moving || waiting) drawElectron(g, X(e.x), Y(e.y), er, t);
      }
      // Pfeile im Ausgangszustand: wohin die Elektronen gehen
      if (s < 0.02 && !o.compact) {
        const a = st.particles[0]!;
        const b = st.particles[nM]!;
        drawCurvedArrow(g, X(a.x) + a.r * u * 1.2, Y(a.y) - a.r * u * 1.2, X(b.x) - b.r * u * 1.2, Y(b.y) - b.r * u * 1.2, Math.min(60, u * 3.2), withAlpha(ro.electron, 0.75), 2);
      }
    }

    /** Beschreibung eines angetippten Teilchens */
    function particleLabel(sc: Scene, i: number, s: number): string {
      const r = sc.r;
      const st = sceneAt(sc, s);
      const q = st.particles[i]!;
      if (q.kind === 'metal') {
        const done = q.charge;
        return done > 0
          ? tx(
              `${r.metalName.de}-Ion ${r.metal}${chargeSup(done)}: hat ${done} Elektron${done > 1 ? 'en' : ''} abgegeben – oxidiert (Reduktionsmittel).`,
              `${r.metalName.en} ion ${r.metal}${chargeSup(done)}: has given off ${done} electron${done > 1 ? 's' : ''} – oxidised (reducing agent).`,
            )
          : tx(`${r.metalName.de}atom: gibt gleich ${r.a} Elektron${r.a > 1 ? 'en' : ''} ab.`, `${r.metalName.en} atom: is about to give off ${r.a} electron${r.a > 1 ? 's' : ''}.`);
      }
      const got = -q.charge;
      return got > 0
        ? tx(
            `${ANION_NAMES[r.nonmetal].de} ${r.nonmetal}${chargeSup(q.charge)}: hat ${got} Elektron${got > 1 ? 'en' : ''} aufgenommen – reduziert (Oxidationsmittel), jetzt acht Außenelektronen.`,
            `${ANION_NAMES[r.nonmetal].en} ${r.nonmetal}${chargeSup(q.charge)}: has taken up ${got} electron${got > 1 ? 's' : ''} – reduced (oxidising agent), now eight outer electrons.`,
          )
        : tx(`${r.nonmetalName.de}atom: ${r.valenceX} Außenelektronen, nimmt ${r.b} auf.`, `${r.nonmetalName.en} atom: ${r.valenceX} outer electrons, takes up ${r.b}.`);
    }

    /** Legende unter der Szene */
    function legend(x: number, y: number, w: number): void {
      const g = surface.g;
      const t = th();
      const ro = roles();
      const short = w < 420;
      const items: [string, string, boolean][] = [
        [tx('Elektron', 'electron'), ro.electron, true],
        [short ? tx('oxidiert', 'oxidised') : tx('oxidiert (gibt e⁻ ab)', 'oxidised (gives off e⁻)'), ro.ox, false],
        [short ? tx('reduziert', 'reduced') : tx('reduziert (nimmt e⁻ auf)', 'reduced (takes up e⁻)'), ro.red, false],
      ];
      let cx = x;
      const size = w < 330 ? 10.5 : 11.5;
      for (const [txt, col, dot] of items) {
        if (dot) drawElectron(g, cx + 5, y - 4, 4, t);
        else {
          g.save();
          g.fillStyle = withAlpha(col, 0.25);
          g.strokeStyle = col;
          g.lineWidth = 1.5;
          g.beginPath();
          g.arc(cx + 5, y - 4, 6, 0, Math.PI * 2);
          g.fill();
          g.stroke();
          g.restore();
        }
        label(txt, cx + 15, y, { size, color: t.muted });
        g.save();
        g.font = `600 ${size}px ${t.font}`;
        cx += 15 + g.measureText(txt).width + 14;
        g.restore();
      }
    }

    /* -------------------------------------------------------------- */
    /* Gleichungsblock (Reaktion)                                      */
    /* -------------------------------------------------------------- */

    function drawEquationBlock(r: Rect, re: Reaction, s: number, narrow: boolean): void {
      const t = th();
      const ro = roles();
      const f = factors(re);
      panel(r);
      const pad = narrow ? 10 : 14;
      const x = r.x + pad;
      const w = r.w - 2 * pad;
      const size = narrow ? 13 : 15.5;
      const active = s > 0.02;
      const tagW = narrow ? 76 : 96;
      let y = r.y + (narrow ? 20 : 24);
      const mn = re.metalName[lang()];
      const nn = `${re.nonmetalName[lang()]} (${eqText(nonmetalFormula(re) + ' -> ' + nonmetalFormula(re)).split(' → ')[0]})`;
      y = eqRow(x, y, w, {
        tag: tx('Oxidation', 'Oxidation'),
        color: ro.ox,
        eq: ctx.isHidden('ox') ? '?' : eqText(halfOx(re)),
        factor: f.fo > 1 && !ctx.isHidden('ox') ? f.fo : null,
        note: ctx.isHidden('ox') ? undefined : tx(`Elektronenabgabe · ${mn} ist das Reduktionsmittel (Elektronendonator)`, `Loss of electrons · ${mn} is the reducing agent (electron donor)`),
        size,
        tagW,
      });
      y = eqRow(x, y, w, {
        tag: tx('Reduktion', 'Reduction'),
        color: ro.red,
        eq: ctx.isHidden('red') ? '?' : eqText(halfRed(re)),
        factor: f.fr > 1 && !ctx.isHidden('red') ? f.fr : null,
        note: ctx.isHidden('red') ? undefined : tx(`Elektronenaufnahme · ${nn} ist das Oxidationsmittel (Elektronenakzeptor)`, `Gain of electrons · ${nn} is the oxidising agent (electron acceptor)`),
        size,
        tagW,
      });
      const g = surface.g;
      g.save();
      g.strokeStyle = withAlpha(t.text, 0.15);
      g.beginPath();
      g.moveTo(x, y - 6);
      g.lineTo(x + w, y - 6);
      g.stroke();
      g.restore();
      eqRow(x, y + 6, w, {
        tag: tx('Redoxreaktion', 'Redox reaction'),
        color: mixColor(t.text, t.bg, 0.3),
        eq: ctx.isHidden('ges') ? '?' : eqText(totalEq(re)),
        note: ctx.isHidden('ges')
          ? undefined
          : active
          ? tx(
              `${f.n} Elektron${f.n > 1 ? 'en' : ''} abgegeben = ${f.n} aufgenommen: Oxidation und Reduktion laufen gleichzeitig ab.`,
              `${f.n} electron${f.n > 1 ? 's' : ''} given off = ${f.n} taken up: oxidation and reduction happen at the same time.`,
            )
          : tx(`Faktoren: kgV(${re.a}, ${re.k * re.b}) = ${f.n} Elektronen`, `Factors: lcm(${re.a}, ${re.k * re.b}) = ${f.n} electrons`),
        size,
        tagW,
      });
    }

    /** Versuch auf dem Labortisch; bei Natrium in Chlor ab Reaktionsbeginn das Foto */
    function drawTrial(r: Rect, re: Reaction): void {
      const g = surface.g;
      const t = th();
      const photo = re.id === 'na-cl' && prog > 0.02 ? ctx.images.get('naCl') : null;
      g.save();
      roundRect(g, r.x, r.y, r.w, r.h, 10);
      g.clip();
      if (photo && photo.width > 0) {
        const k = Math.max(r.w / photo.width, r.h / photo.height);
        g.drawImage(photo, r.x + (r.w - photo.width * k) / 2, r.y + (r.h - photo.height * k) / 2, photo.width * k, photo.height * k);
      } else {
        const floor = r.y + r.h - Math.max(10, r.h * 0.09);
        drawLabBench(g, { ...r, top: floor, theme: t, image: ctx.images.get('bench') });
        const burner = ctx.images.get('bunsenbrenner') as (CanvasImageSource & { width: number; height: number }) | null;
        drawExperiment(g, { x: r.x, y: r.y + 6, w: r.w, h: floor - r.y }, re, { s: prog, time, burner }, t);
      }
      g.restore();
    }

    /* -------------------------------------------------------------- */
    /* Ansicht Reaktion                                                */
    /* -------------------------------------------------------------- */

    function drawReactionView(W: number, H: number): void {
      const t = th();
      const re = rx();
      const sc = sceneOf(re.id as ReactionId);
      const narrow = W < 600;
      hits = [];
      const sceneR: Rect = narrow ? { x: 8, y: 8, w: W - 16, h: H * 0.36 } : { x: 8, y: 8, w: W * 0.63 - 12, h: H * 0.6 };
      const expR: Rect = narrow ? { x: 8, y: sceneR.y + sceneR.h + 8, w: W - 16, h: H * 0.2 } : { x: sceneR.x + sceneR.w + 8, y: 8, w: W - sceneR.w - 24, h: sceneR.h };
      const eqR: Rect = narrow ? { x: 8, y: expR.y + expR.h + 8, w: W - 16, h: H - expR.y - expR.h - 16 } : { x: 8, y: sceneR.y + sceneR.h + 8, w: W - 16, h: H - sceneR.h - 24 };
      // Szene
      panel(sceneR);
      const st = sceneAt(sc, prog);
      const counter = `${tx('e⁻ übertragen', 'e⁻ transferred')}: ${st.transferred} / ${st.total}`;
      const cs = narrow ? 11 : 12;
      const g0 = surface.g;
      g0.save();
      g0.font = `700 ${cs}px ${t.font}`;
      const cw = g0.measureText(counter).width;
      const title = stageName(prog)[lang()];
      g0.font = `700 ${narrow ? 12 : 13}px ${t.font}`;
      // Schmal: passen Titel und Zähler nicht nebeneinander, steht der Zähler in einer zweiten Zeile
      const twoRows = narrow && g0.measureText(title).width > sceneR.w - cw - 40;
      g0.restore();
      const titleW = twoRows ? sceneR.w - 24 : sceneR.w - cw - 40;
      label(title, sceneR.x + 12, sceneR.y + 20, { color: t.text, size: fitSize(title, titleW, narrow ? 12 : 13, 700, 9.5), weight: 700 });
      label(counter, twoRows ? sceneR.x + 12 : sceneR.x + sceneR.w - 12, sceneR.y + (twoRows ? 37 : 20), { align: twoRows ? 'left' : 'right', size: cs, color: roles().electron, weight: 700 });
      const top = twoRows ? 44 : 28;
      const inner: Rect = { x: sceneR.x + 8, y: sceneR.y + top, w: sceneR.w - 16, h: sceneR.h - top - (narrow ? 20 : 24) };
      drawScene(sc, prog, inner, { shells: p.ae, taps: true });
      legend(sceneR.x + 12, sceneR.y + sceneR.h - 10, sceneR.w - 24);
      // Versuch
      panel(expR);
      label(tx('Versuch', 'Experiment'), expR.x + 12, expR.y + 20, { color: t.text, size: 13, weight: 700 });
      if (narrow) {
        const pic: Rect = { x: expR.x + 6, y: expR.y + 28, w: expR.w * 0.38, h: expR.h - 34 };
        drawTrial(pic, re);
        const tx0 = pic.x + pic.w + 8;
        let y = wrap(re.observation[lang()], tx0, expR.y + 22, expR.x + expR.w - tx0 - 8, { size: 11, color: t.muted, lh: 14, maxLines: 6 });
        if (re.hood)
          wrap(tx('Lehrerversuch im Abzug, Schutzbrille.', 'Teacher demonstration in a fume hood, safety goggles.'), tx0, y + 2, expR.x + expR.w - tx0 - 8, {
            size: 10.5,
            color: t.series[1],
            weight: 700,
          });
      } else {
        // Text steht unten, das Bild füllt den Rest der Karte
        const hoodText = tx('Lehrerversuch im Abzug, Schutzbrille.', 'Teacher demonstration in a fume hood, safety goggles.');
        const lines = Math.min(7, splitLines(re.observation[lang()], expR.w - 24, `600 11.5px ${t.font}`).length);
        const hoodLines = re.hood ? splitLines(hoodText, expR.w - 24, `700 11px ${t.font}`).length : 0;
        const textTop = Math.max(expR.y + expR.h * 0.45, expR.y + expR.h - lines * 15 - hoodLines * 15 - 14);
        drawTrial({ x: expR.x + 8, y: expR.y + 30, w: expR.w - 16, h: textTop - expR.y - 36 }, re);
        let y = wrap(re.observation[lang()], expR.x + 12, textTop + 12, expR.w - 24, { size: 11.5, color: t.muted, lh: 15, maxLines: 7 });
        if (re.hood)
          wrap(tx('Lehrerversuch im Abzug, Schutzbrille.', 'Teacher demonstration in a fume hood, safety goggles.'), expR.x + 12, y + 4, expR.w - 24, { size: 11, color: t.series[1], weight: 700 });
      }
      // Gleichungen
      drawEquationBlock(eqR, re, prog, narrow);
    }

    /* -------------------------------------------------------------- */
    /* Ansicht Ausgleichen                                             */
    /* -------------------------------------------------------------- */

    /**
     * Teilchen einer Teilgleichung als Kugeln (Moleküle zu zweit), darunter je
     * Teilchen die Elektronen, die es abgibt bzw. aufnimmt.
     */
    function particleRow(r: Rect, sym: string, size: 1 | 2, count: number, per: number): void {
      const g = surface.g;
      const t = th();
      const slot = Math.min(r.w / count, 120);
      // enge Plätze: höchstens zwei Elektronen nebeneinander
      const cols = Math.min(per, slot < 44 ? 2 : 4);
      const rows = Math.ceil(per / cols);
      const er = Math.max(2.4, Math.min(7, slot / (cols * 3), r.h / 14));
      const gap = er * 2.6;
      const eh = rows * gap;
      const rad = Math.max(7, Math.min(26, (slot - 6) / (size === 2 ? 3.7 : 2.1), (r.h - eh - 6) / 2));
      const cy = r.y + (r.h - eh - 2 * rad - 6) / 2 + rad;
      for (let i = 0; i < count; i++) {
        const cx = r.x + slot * (i + 0.5);
        for (let a = 0; a < size; a++) {
          const ax = cx + (size === 2 ? (a - 0.5) * rad * 1.5 : 0);
          drawShellAtom(g, ax, cy, rad, sym, 0, { colors: colors(), theme: t, font: t.font, shell: null });
        }
        for (let e = 0; e < per; e++) {
          const inRow = Math.min(cols, per - Math.floor(e / cols) * cols);
          drawElectron(g, cx + ((e % cols) - (inRow - 1) / 2) * gap, cy + rad + 6 + er + Math.floor(e / cols) * gap, er, t);
        }
      }
    }

    function stepper(id: 'fo' | 'fr', x: number, y: number, s: number, value: number, color: string): number {
      const t = th();
      const g = surface.g;
      drawStepButton(g, x, y, s, '−', t, value > 1, t.font);
      hits.push({
        id: `${id}:-`,
        rect: { x, y, w: s, h: s },
        label: tx(`Faktor ${id === 'fo' ? 'der Oxidation' : 'der Reduktion'} verkleinern`, `Decrease the factor of the ${id === 'fo' ? 'oxidation' : 'reduction'}`),
      });
      label(`· ${value}`, x + s + 8, y + s * 0.72, { size: s * 0.62, weight: 800, color });
      const bx = x + s + 8 + s * 1.25;
      drawStepButton(g, bx, y, s, '+', t, value < MAX_FACTOR, t.font);
      hits.push({
        id: `${id}:+`,
        rect: { x: bx, y, w: s, h: s },
        label: tx(`Faktor ${id === 'fo' ? 'der Oxidation' : 'der Reduktion'} vergrößern`, `Increase the factor of the ${id === 'fo' ? 'oxidation' : 'reduction'}`),
      });
      return bx + s;
    }

    /** Balkenwaage: links abgegebene, rechts aufgenommene Elektronen */
    function drawBalance(r: Rect, given: number, taken: number): void {
      const g = surface.g;
      const t = th();
      const ro = roles();
      const cx = r.x + r.w / 2;
      const top = r.y + Math.max(26, r.h * 0.22);
      const beam = Math.min(r.w / 2 - 52, 150);
      const tilt = Math.max(-0.28, Math.min(0.28, (taken - given) * 0.05));
      const col = mixColor(t.muted, t.text, 0.3);
      g.save();
      // Ständer
      g.strokeStyle = col;
      g.fillStyle = col;
      g.lineWidth = 4;
      g.beginPath();
      g.moveTo(cx, top);
      g.lineTo(cx, r.y + r.h - 16);
      g.stroke();
      roundRect(g, cx - 40, r.y + r.h - 18, 80, 8, 4);
      g.fill();
      // Balken
      const lx = cx - Math.cos(tilt) * beam;
      const ly = top - Math.sin(tilt) * beam;
      const rxp = cx + Math.cos(tilt) * beam;
      const ryp = top + Math.sin(tilt) * beam;
      g.lineWidth = 5;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(lx, ly);
      g.lineTo(rxp, ryp);
      g.stroke();
      g.beginPath();
      g.arc(cx, top, 6, 0, Math.PI * 2);
      g.fill();
      // Schalen mit Elektronen
      const pan = (px: number, py: number, n: number, c: string, title: string) => {
        const hang = 34;
        g.strokeStyle = withAlpha(col, 0.8);
        g.lineWidth = 1.5;
        g.beginPath();
        g.moveTo(px, py);
        g.lineTo(px - 34, py + hang);
        g.moveTo(px, py);
        g.lineTo(px + 34, py + hang);
        g.stroke();
        g.fillStyle = withAlpha(c, 0.25);
        g.strokeStyle = c;
        g.lineWidth = 2;
        g.beginPath();
        g.ellipse(px, py + hang, 42, 8, 0, 0, Math.PI);
        g.closePath();
        g.fill();
        g.stroke();
        // Elektronen als Häufchen
        const per = 8;
        for (let i = 0; i < Math.min(n, 24); i++) {
          const row = Math.floor(i / per);
          const k = i % per;
          drawElectron(g, px - 31 + k * 9 + (row % 2) * 4, py + hang - 4 - row * 8, 3.6, t);
        }
        label(title, px, py + hang + 24, { align: 'center', size: 11.5, color: c, weight: 700 });
      };
      pan(lx, ly, given, ro.ox, `${given} ${tx('abgegeben', 'given off')}`);
      pan(rxp, ryp, taken, ro.red, `${taken} ${tx('aufgenommen', 'taken up')}`);
      g.restore();
    }

    function drawBalanceView(W: number, H: number): void {
      const t = th();
      const ro = roles();
      const re = rx();
      const narrow = W < 600;
      hits = [];
      const bal = electronBalance(re, p.fo, p.fr);
      const rowH = narrow ? H * 0.23 : H * 0.26;
      const box1: Rect = { x: 8, y: 8, w: W - 16, h: rowH };
      const box2: Rect = { x: 8, y: box1.y + rowH + 8, w: W - 16, h: rowH };
      const s = narrow ? 30 : 34;
      const rows: [Rect, 'fo' | 'fr', string, string, number, number, string][] = [
        [box1, 'fo', tx('Oxidation', 'Oxidation'), eqText(halfOx(re)), p.fo, bal.given, ro.ox],
        [box2, 'fr', tx('Reduktion', 'Reduction'), eqText(halfRed(re)), p.fr, bal.taken, ro.red],
      ];
      for (const [box, id, tag, eq, f, n, col] of rows) {
        panel(box);
        const pw = pill(tag, box.x + 12, box.y + 22, col, 11);
        const eqW = narrow ? box.w - pw - 34 : box.w * 0.5 - pw - 20;
        const fs = fitSize(eq, eqW, narrow ? 15 : 17, 700);
        label(eq, box.x + 12 + pw + 10, box.y + 22 + fs * 0.36, { color: t.text, size: fs, weight: 700 });
        const sy = narrow ? box.y + 40 : box.y + box.h / 2 - s / 2 + 6;
        const sx = narrow ? box.x + 12 : box.x + 12;
        const end = stepper(id, sx, sy, s, f, col);
        // Elektronen dieser Zeile
        const ex = narrow ? end + 8 : box.x + box.w * 0.5;
        const perAtom = id === 'fo' ? re.a : re.k * re.b;
        const head =
          id === 'fo'
            ? tx(`${f} · ${perAtom} = ${n} ${n === 1 ? 'Elektron' : 'Elektronen'} abgegeben`, `${f} · ${perAtom} = ${n} ${n === 1 ? 'electron' : 'electrons'} given off`)
            : tx(`${f} · ${perAtom} = ${n} ${n === 1 ? 'Elektron' : 'Elektronen'} aufgenommen`, `${f} · ${perAtom} = ${n} ${n === 1 ? 'electron' : 'electrons'} taken up`);
        const hy = narrow ? sy + s + 22 : box.y + 22;
        const hx = narrow ? box.x + 12 : ex;
        label(head, hx, hy, { size: narrow ? 11.5 : 12.5, color: col, weight: 700 });
        const pr: Rect = narrow
          ? { x: ex, y: box.y + 34, w: box.x + box.w - ex - 8, h: hy - 14 - (box.y + 34) }
          : { x: ex, y: hy + 10, w: box.x + box.w - ex - 12, h: box.y + box.h - hy - 18 };
        particleRow(pr, id === 'fo' ? re.metal : re.nonmetal, id === 'fo' ? 1 : (re.k as 1 | 2), f, perAtom);
        // Teilchen, die dazu gehören
        const atoms =
          id === 'fo'
            ? tx(`${f} ${re.metalName.de}atom${f > 1 ? 'e' : ''}`, `${f} ${re.metalName.en} atom${f > 1 ? 's' : ''}`)
            : re.k === 2
              ? tx(`${f} ${re.nonmetalName.de}-Molekül${f > 1 ? 'e' : ''} (${2 * f} Atome)`, `${f} ${re.nonmetalName.en} molecule${f > 1 ? 's' : ''} (${2 * f} atoms)`)
              : tx(`${f} ${re.nonmetalName.de}atom${f > 1 ? 'e' : ''}`, `${f} ${re.nonmetalName.en} atom${f > 1 ? 's' : ''}`);
        label(atoms, narrow ? box.x + 12 : sx, box.y + box.h - 10, { size: 11, color: t.muted });
      }
      // Waage und Ergebnis
      const restY = box2.y + rowH + 8;
      const restH = H - restY - 8;
      const balR: Rect = narrow ? { x: 8, y: restY, w: W - 16, h: restH * 0.41 } : { x: 8, y: restY, w: W * 0.42, h: restH };
      const resR: Rect = narrow ? { x: 8, y: balR.y + balR.h + 8, w: W - 16, h: restH - balR.h - 8 } : { x: balR.x + balR.w + 8, y: restY, w: W - balR.w - 24, h: restH };
      panel(balR);
      drawBalance(balR, bal.given, bal.taken);
      const f = factors(re);
      const lines: Line[] = [];
      let title: string;
      let accent: string;
      if (bal.balanced) {
        const eq = totalEqWith(re, p.fo, p.fr);
        title = tx('Ausgeglichen', 'Balanced');
        accent = t.series[2]!;
        lines.push({ text: ctx.isHidden('ges') ? '?' : eq ? eqText(eq) : '', bold: true });
        lines.push({ text: tx(`${bal.given} Elektronen abgegeben = ${bal.taken} aufgenommen`, `${bal.given} electrons given off = ${bal.taken} taken up`) });
        if (!bal.smallest)
          lines.push({
            text: tx(
              `Stimmt, lässt sich aber kürzen: kleinste Faktoren ${f.fo} und ${f.fr}${ctx.isHidden('ges') ? '' : ` → ${eqText(totalEq(re))}`}`,
              `Correct, but can be reduced: smallest factors ${f.fo} and ${f.fr}${ctx.isHidden('ges') ? '' : ` → ${eqText(totalEq(re))}`}`,
            ),
            color: t.muted,
          });
        else lines.push({ text: tx(`Kleinste Faktoren: kgV(${re.a}, ${re.k * re.b}) = ${f.n}`, `Smallest factors: lcm(${re.a}, ${re.k * re.b}) = ${f.n}`), color: t.muted });
      } else {
        title = tx('Noch nicht ausgeglichen', 'Not balanced yet');
        accent = t.series[1]!;
        const d = Math.abs(bal.diff);
        lines.push({
          text:
            bal.diff > 0
              ? tx(
                  `Es blieben ${d} Elektron${d > 1 ? 'en' : ''} übrig – das geht nicht: Elektronen werden nur übergeben, nie frei abgegeben.`,
                  `${d} electron${d > 1 ? 's' : ''} would be left over – impossible: electrons are only handed over, never released freely.`,
                )
              : tx(
                  `Es ${d > 1 ? 'fehlen' : 'fehlt'} ${d} Elektron${d > 1 ? 'en' : ''} – das Nichtmetall kann nur so viele aufnehmen, wie das Metall abgibt.`,
                  `${d} electron${d > 1 ? 's are' : ' is'} missing – the non-metal can only take up as many as the metal gives off.`,
                ),
        });
        lines.push({ text: tx(`Tipp: kleinstes gemeinsames Vielfaches von ${re.a} und ${re.k * re.b}`, `Hint: least common multiple of ${re.a} and ${re.k * re.b}`), color: t.muted });
      }
      lines.push({
        text: tx(
          `Ionen im Produkt ${formulaText(re.product)}: ${re.metal}${chargeSup(re.a)} und ${re.nonmetal}${chargeSup(-re.b)} im Verhältnis ${f.p}\u00a0:\u00a0${f.q}`,
          `Ions in the product ${formulaText(re.product)}: ${re.metal}${chargeSup(re.a)} and ${re.nonmetal}${chargeSup(-re.b)} in the ratio ${f.p}\u00a0:\u00a0${f.q}`,
        ),
        color: t.muted,
      });
      card(resR, title, lines, accent);
    }

    /* -------------------------------------------------------------- */
    /* Ansicht Metall in Salzlösung                                    */
    /* -------------------------------------------------------------- */

    function solutionColor(id: SaltId, ext: number): string {
      const t = th();
      const x = SALTS[id];
      if (x.tintBefore === 'none') return aqueousColor('none', 0, t);
      const blue = aqueousColor('blue', 1 - ext * 0.75, t);
      return x.tintAfter === 'paleGreen' ? mixColor(blue, aqueousColor('paleGreen', 1, t), ext * 0.55) : blue;
    }

    function drawZoom(r: Rect, id: SaltId, mins: number): void {
      const g = surface.g;
      const t = th();
      const x = SALTS[id];
      const z = zoomAt(x, mins);
      // Rahmen im Seitenverhältnis des Ausschnitts
      const fh = Math.min(r.h, r.w * (ZOOM.h / ZOOM.w) + 10);
      r = { x: r.x, y: r.y + (r.h - fh) / 2, w: r.w, h: fh };
      const u = Math.min((r.w - 8) / ZOOM.w, (r.h - 8) / ZOOM.h);
      const ox = r.x + (r.w - ZOOM.w * u) / 2;
      const oy = r.y + (r.h - ZOOM.h * u) / 2;
      g.save();
      roundRect(g, r.x, r.y, r.w, r.h, 14);
      g.clip();
      g.fillStyle = solutionColor(id, saltExtent(x, mins));
      g.fillRect(r.x, r.y, r.w, r.h);
      // Metall unten
      g.fillStyle = withAlpha(metalSurfaceColor(x.metal, t), 0.5);
      g.fillRect(r.x, oy + 9.4 * u, r.w, r.h);
      for (const q of z.particles) {
        const px = ox + q.x * u;
        const py = oy + q.y * u;
        if (q.role === 'spectator') {
          drawSulfate(g, px, py, u * 0.55, colors(), t, 0.8);
          continue;
        }
        const rr = q.charge ? radiusOf(q.sym, q.charge) * u * 1.15 : u * 1.15;
        const ring = q.role === 'leaving' || q.role === 'dissolved' ? roles().ox : q.role === 'arriving' || q.role === 'deposit' ? roles().red : undefined;
        drawShellAtom(g, px, py, rr, q.sym, q.charge, { colors: colors(), theme: t, font: t.font, shell: null, ring });
      }
      for (const e of z.electrons) drawElectron(g, ox + e.x * u, oy + e.y * u, Math.max(3, u * 0.28), t);
      g.restore();
      g.save();
      g.strokeStyle = withAlpha(t.text, 0.35);
      g.lineWidth = 2;
      roundRect(g, r.x, r.y, r.w, r.h, 14);
      g.stroke();
      g.restore();
    }

    function drawSaltView(W: number, H: number): void {
      const t = th();
      const ro = roles();
      const id = p.sl as SaltId;
      const x = SALTS[id];
      const narrow = W < 600;
      hits = [];
      const ext = saltExtent(x, minutes);
      // schmal: oben der Ausschnitt in voller Breite (lesbare Teilchen), darunter Becherglas und Gleichungen nebeneinander
      const zoomNarrowH = Math.min(H * 0.42, (W - 16) * (ZOOM.h / ZOOM.w) + 58);
      const beakR: Rect = narrow ? { x: 8, y: zoomNarrowH + 16, w: (W - 24) * 0.36, h: H - zoomNarrowH - 24 } : { x: 8, y: 8, w: W * 0.28, h: H - 16 };
      const zoomR: Rect = narrow ? { x: 8, y: 8, w: W - 16, h: zoomNarrowH } : { x: beakR.x + beakR.w + 8, y: 8, w: W - beakR.w - 24, h: H * 0.5 };
      const cardR: Rect = narrow ? { x: beakR.x + beakR.w + 8, y: beakR.y, w: W - beakR.w - 24, h: beakR.h } : { x: zoomR.x, y: zoomR.y + zoomR.h + 8, w: zoomR.w, h: H - zoomR.h - 24 };
      // Becherglas
      panel(beakR);
      const ty = wrap(x.name[lang()], beakR.x + 8, beakR.y + 18, beakR.w - 14, { size: narrow ? 11 : 12.5, weight: 700, maxLines: 2 });
      label(`t = ${ctx.fmt.fixed(minutes, 0)} min`, beakR.x + 10, ty + 2, { size: 11.5 });
      const bh = Math.min(beakR.h - (narrow ? 84 : 70), beakR.w * (narrow ? 1.2 : 1.05));
      // breit: Beobachtung (Stoffebene) im freien Platz über dem Becherglas
      if (!narrow && !ctx.isHidden('ges')) {
        const room = Math.floor((beakR.y + beakR.h - 26 - bh * 1.18 - (ty + 22)) / 15);
        if (room >= 2) wrap(x.observation[lang()], beakR.x + 10, ty + 26, beakR.w - 20, { size: 11.5, color: t.text, maxLines: Math.min(8, room) });
      }
      // Labortisch unter dem Becherglas
      const floor = beakR.y + beakR.h - 26;
      const benchY = floor - bh * 1.18;
      surface.g.save();
      roundRect(surface.g, beakR.x, beakR.y, beakR.w, beakR.h, 12);
      surface.g.clip();
      drawLabBench(surface.g, { x: beakR.x, y: benchY, w: beakR.w, h: beakR.y + beakR.h - benchY, top: floor, theme: t, image: ctx.images.get('bench') });
      surface.g.restore();
      const strip = drawBeakerWithStrip(
        surface.g,
        beakR.x + beakR.w / 2,
        floor,
        bh,
        { metal: x.metal, liquid: solutionColor(id, ext), coating: ext, coatingColor: metalSurfaceColor('Cu', t) },
        t,
      );
      // Lupe: Verbindung zum Ausschnitt
      const g = surface.g;
      const lx = strip.x + strip.w;
      const ly = strip.y + strip.h * 0.4;
      g.save();
      g.strokeStyle = withAlpha(t.text, 0.35);
      g.lineWidth = 1.5;
      g.setLineDash([4, 4]);
      g.beginPath();
      g.arc(lx, ly, 9, 0, Math.PI * 2);
      g.stroke();
      if (!narrow) {
        g.beginPath();
        g.moveTo(lx + 9, ly);
        g.lineTo(zoomR.x, zoomR.y + zoomR.h * 0.75);
        g.stroke();
      }
      g.restore();
      // Ausschnitt
      const zr: Rect = { x: zoomR.x, y: zoomR.y + 24, w: zoomR.w, h: zoomR.h - 24 - (narrow ? 20 : 24) };
      label(narrow ? tx('Ausschnitt', 'Close-up') : tx('Ausschnitt der Oberfläche', 'Close-up of the surface'), zoomR.x + 4, zoomR.y + 16, { color: t.text, size: 12.5, weight: 700 });
      drawZoom(zr, id, minutes);
      const z = zoomAt(x, minutes);
      const zl = ctx.isHidden('ges')
        ? ''
        : x.reacts
        ? narrow
          ? tx(`${z.done} von ${ZOOM_EVENTS} Cu²⁺ abgeschieden`, `${z.done} of ${ZOOM_EVENTS} Cu²⁺ deposited`)
          : tx(
              `${z.done} von ${ZOOM_EVENTS} Kupfer-Ionen abgeschieden · Sulfat-Ionen (SO₄²⁻) bleiben unverändert`,
              `${z.done} of ${ZOOM_EVENTS} copper ions deposited · sulfate ions (SO₄²⁻) stay unchanged`,
            )
        : tx('Keine Elektronen gehen über.', 'No electrons are transferred.');
      label(zl, zoomR.x + 4, zoomR.y + zoomR.h - 6, { size: fitSize(zl, zoomR.w - 8, 11.5, 600, 9), color: t.muted });
      // Gleichungen und Deutung
      const eqs = saltEquations(x);
      panel(cardR);
      const pad = 12;
      let y = cardR.y + 22;
      const w = cardR.w - 2 * pad;
      const size = narrow ? 13 : 13.5;
      if (ctx.isHidden('ges')) {
        y = wrap(tx('Gleichungen: erst selbst aufstellen, dann aufdecken.', 'Equations: write them yourself first, then reveal them.'), cardR.x + pad, y, w, { size: 12.5, color: t.muted });
      } else if (eqs && !narrow) {
        const cw = (w - 16) / 2;
        const x2 = cardR.x + pad + cw + 16;
        let y1 = eqRow(cardR.x + pad, y, cw, {
          tag: tx('Oxidation', 'Oxidation'),
          color: ro.ox,
          eq: eqText(eqs.ox),
          note: tx(`${x.metal}-Atome geben Elektronen ab und gehen in Lösung.`, `${x.metal} atoms give off electrons and go into solution.`),
          size,
          tagW: 84,
        });
        y1 = eqRow(cardR.x + pad, y1, cw, {
          tag: tx('Reduktion', 'Reduction'),
          color: ro.red,
          eq: eqText(eqs.red),
          note: tx('Kupfer-Ionen nehmen sie auf und setzen sich als Kupfer ab.', 'Copper ions take them up and deposit as copper.'),
          size,
          tagW: 84,
        });
        let y2 = eqRow(x2, y, cw, { tag: tx('Ionen', 'Ions'), color: mixColor(t.text, t.bg, 0.3), eq: eqText(eqs.ionic), size, stack: true });
        y2 = eqRow(x2, y2, cw, { tag: tx('Salze', 'Salts'), color: mixColor(t.text, t.bg, 0.45), eq: eqText(eqs.total), size, stack: true });
        y2 = wrap(tx('Zuschauer-Ionen: SO₄²⁻ bleibt unverändert gelöst.', 'Spectator ions: SO₄²⁻ stays dissolved and unchanged.'), x2, y2 + 2, cw, { size: 11.5, color: t.muted });
        y = Math.max(y1, y2);
      } else if (eqs) {
        // schmale Spalte: Plakette über der Gleichung, Deutung steckt in den Plaketten
        const sx = cardR.x + pad;
        y = eqRow(sx, y, w, { tag: tx('Oxidation: Elektronenabgabe', 'Oxidation: electron loss'), color: ro.ox, eq: eqText(eqs.ox), size, stack: true }) - 4;
        y = eqRow(sx, y, w, { tag: tx('Reduktion: Elektronenaufnahme', 'Reduction: electron gain'), color: ro.red, eq: eqText(eqs.red), size, stack: true }) - 4;
        y = eqRow(sx, y, w, { tag: tx('Ionen', 'Ions'), color: mixColor(t.text, t.bg, 0.3), eq: eqText(eqs.ionic), size, stack: true }) - 4;
        y = eqRow(sx, y, w, { tag: tx('Salze', 'Salts'), color: mixColor(t.text, t.bg, 0.45), eq: eqText(eqs.total), size, stack: true });
        y = wrap(tx('Zuschauer-Ionen: SO₄²⁻ bleibt unverändert gelöst.', 'Spectator ions: SO₄²⁻ stays dissolved and unchanged.'), sx, y + 2, w, { size: 11, color: t.muted });
      } else {
        y = wrap(tx('Keine Reaktion', 'No reaction'), cardR.x + pad, y, w, { size: 15, weight: 700 });
        y = wrap(
          tx(
            'Kupferatome geben ihre Elektronen nicht an Zink-Ionen ab. Umgekehrt läuft die Reaktion: Zink in Kupfersulfatlösung. Welches Metall welche Ionen reduziert, ordnet die Redoxreihe.',
            'Copper atoms do not give their electrons to zinc ions. The other way round the reaction happens: zinc in copper sulfate solution. The reactivity series orders which metal reduces which ions.',
          ),
          cardR.x + pad,
          y + 4,
          w,
          { size: 12, color: t.muted },
        );
      }
      // schmal: Beobachtung in der Karte, so viele Zeilen, wie passen
      const room = Math.floor((cardR.y + cardR.h - y - 16) / 15);
      if (narrow && room >= 1 && !ctx.isHidden('ges')) wrap(x.observation[lang()], cardR.x + pad, y + 10, w, { size: 11.5, color: t.text, maxLines: Math.min(6, room) });
    }

    /* -------------------------------------------------------------- */
    /* Ansicht Vergleich                                               */
    /* -------------------------------------------------------------- */

    function drawCompareView(W: number, H: number): void {
      const t = th();
      const ro = roles();
      const pair = PAIRS[p.vp as PairId];
      const narrow = W < 600;
      hits = [];
      const colW = (W - 24) / 2;
      const bannerH = narrow ? 60 : 50;
      const colH = H - bannerH - 24;
      // schmal: beide Reaktionen untereinander, damit die Szene die volle Breite bekommt
      const rowH = (colH - 8) / 2;
      pair.forEach((id, k) => {
        const re = REACTIONS[id];
        const c: Rect = narrow ? { x: 8, y: 8 + k * (rowH + 8), w: W - 16, h: rowH } : { x: 8 + k * (colW + 8), y: 8, w: colW, h: colH };
        panel(c);
        const head = re.name[lang()];
        label(head, c.x + 10, c.y + 20, { color: t.text, size: fitSize(head, c.w - 20, 13.5, 700), weight: 700 });
        // schmal: ohne Schalen, sonst drängen sich die Elektronen der kleinen Szene
        const sceneH = narrow ? Math.max(rowH * 0.4, rowH - 160) : Math.max(colH * 0.42, colH - 220);
        drawScene(sceneOf(id), prog, { x: c.x + 4, y: c.y + 26, w: c.w - 8, h: sceneH }, { shells: p.ae && !narrow, taps: false, compact: true });
        let y = c.y + 26 + sceneH + (narrow ? 12 : 16);
        const size = narrow ? 11.5 : 13.5;
        const x = c.x + 10;
        const w = c.w - 20;
        const eqs: [string, string, string][] = [
          [tx('Ox.', 'Ox.'), ro.ox, eqText(halfOx(re))],
          [tx('Red.', 'Red.'), ro.red, eqText(halfRed(re))],
          [tx('Gesamt', 'Total'), mixColor(t.text, t.bg, 0.3), eqText(totalEq(re))],
        ];
        if (ctx.isHidden('ox')) return;
        for (const [tag, col, eq] of eqs) y = eqRow(x, y, w, { tag, color: col, eq, size, tagW: 52 }) - (narrow ? 3 : 4);
        // alter und erweiterter Begriff
        y += 4;
        const yes = tx('ja', 'yes');
        const no = tx('nein', 'no');
        const rows: [string, boolean][] = [
          [narrow ? tx('mit Sauerstoff?', 'with oxygen?') : tx('Reaktion mit Sauerstoff?', 'Reaction with oxygen?'), oldOxidation(re)],
          [narrow ? tx('gibt e⁻ ab?', 'gives off e⁻?') : tx('Metall gibt Elektronen ab?', 'Metal gives off electrons?'), true],
        ];
        // schmal: beide Fragen in einer Zeile (je eine Hälfte)
        const qw = narrow ? (w - 16) / 2 : w;
        rows.forEach(([q, v], i) => {
          const qx = narrow ? x + i * (qw + 16) : x;
          const qs = fitSize(q, qw - 40, narrow ? 11 : 12, 600);
          label(q, qx, y, { size: qs, color: t.muted });
          label(v ? yes : no, qx + qw, y, { size: qs, align: 'right', weight: 800, color: v ? t.series[2] : t.series[1] });
          if (!narrow) y += 19;
        });
        if (narrow) y += 16;
        y += 2;
        const verdict = oldOxidation(re)
          ? tx('Oxidation – nach altem und neuem Begriff', 'Oxidation – by the old and the new concept')
          : tx('Oxidation – erst nach dem erweiterten Begriff', 'Oxidation – only by the extended concept');
        wrap(verdict, x, y + 4, w, { size: narrow ? 11 : 12.5, weight: 700, color: ro.ox, maxLines: narrow ? 2 : 3 });
      });
      // Gemeinsamkeit
      const b: Rect = { x: 8, y: H - bannerH - 8, w: W - 16, h: bannerH };
      const a = REACTIONS[pair[0]];
      const c = REACTIONS[pair[1]];
      if (ctx.isHidden('ox')) return;
      const same = a.a === c.a;
      drawCard(surface.g, b, t, ro.ox);
      const msg = same
        ? tx(
            `In beiden Fällen dieselbe Oxidation: ${eqText(halfOx(a))}. Ob Sauerstoff, Chlor oder Schwefel die Elektronen aufnimmt, ist egal.`,
            `The same oxidation in both cases: ${eqText(halfOx(a))}. Whether oxygen, chlorine or sulfur takes up the electrons does not matter.`,
          )
        : tx(
            `${a.metalName.de} gibt je nach Partner ${a.a} oder ${c.a} Elektronen ab (${eqText(ionEq(a)).split(' → ')[1]!.split(' + ')[0]} bzw. ${eqText(ionEq(c)).split(' → ')[1]!.split(' + ')[0]}). Beides ist eine Oxidation – ganz ohne Sauerstoff.`,
            `${a.metalName.en} gives off ${a.a} or ${c.a} electrons depending on the partner (${eqText(ionEq(a)).split(' → ')[1]!.split(' + ')[0]} or ${eqText(ionEq(c)).split(' → ')[1]!.split(' + ')[0]}). Both are oxidations – with no oxygen at all.`,
          );
      wrap(msg, b.x + 12, b.y + 20, b.w - 24, { size: narrow ? 11.5 : 12.5, weight: 600, maxLines: 3 });
    }

    /* -------------------------------------------------------------- */
    /* Üben                                                            */
    /* -------------------------------------------------------------- */

    function drawQuiz(W: number, H: number): void {
      hits = [];
      sheet.draw(W, H, {
        n: p.qn,
        advanced: task.level !== 1,
        note: task.predict ? tx('erst vermuten', 'predict first') : undefined,
        question: task.text[lang()],
        choices: task.choices?.map((c) => c[lang()]),
        answer: p.qa,
        badInput,
        verdict,
        tries,
        solution: task.solution[lang()],
        score,
        figure: task.show && (verdict === true || tries >= 2)
          ? (r) => {
              const h = Math.min(r.h, 180);
              drawTaskPicture(task.show!, { x: r.x, y: r.y + (r.h - h) / 2, w: r.w, h });
            }
          : null,
      });
    }

    /** kleines Bild zur Lösung */
    function drawTaskPicture(show: NonNullable<RedoxTask['show']>, r: Rect): void {
      panel(r);
      if (show.type === 'scene') drawScene(sceneOf(show.id), 2, { x: r.x + 6, y: r.y + 6, w: r.w - 12, h: r.h - 12 }, { shells: true, taps: false, compact: true });
      else {
        const x = SALTS[show.id];
        const half = (r.w - 18) / 2;
        const ext = saltExtent(x, 20);
        drawBeakerWithStrip(
          surface.g,
          r.x + 6 + half / 2,
          r.y + r.h - 8,
          Math.min(r.h - 30, half * 0.95),
          { metal: x.metal, liquid: solutionColor(show.id, ext), coating: ext, coatingColor: metalSurfaceColor('Cu', th()) },
          th(),
        );
        drawZoom({ x: r.x + 12 + half, y: r.y + 6, w: half, h: r.h - 12 }, show.id, 20);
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
    /* Tippen und Tastatur                                             */
    /* -------------------------------------------------------------- */

    const inRect = (r: Rect, x: number, y: number) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;

    const tap = (id: string) => {
      const [kind, val] = id.split(':') as [string, string];
      if (kind === 'p') {
        picked = Number(val);
        ctx.announce(particleLabel(sceneOf(p.r as ReactionId), picked, prog));
      } else if (kind === 'fo' || kind === 'fr') {
        const cur = kind === 'fo' ? p.fo : p.fr;
        const next = Math.max(1, Math.min(MAX_FACTOR, cur + (val === '+' ? 1 : -1)));
        if (next !== cur) {
          ctx.set(kind === 'fo' ? { fo: next } : { fr: next });
          const re = rx();
          const b = electronBalance(re, kind === 'fo' ? next : p.fo, kind === 'fr' ? next : p.fr);
          ctx.announce(
            b.balanced
              ? tx(`Ausgeglichen: ${b.given} Elektronen.`, `Balanced: ${b.given} electrons.`)
              : tx(`${b.given} abgegeben, ${b.taken} aufgenommen.`, `${b.given} given off, ${b.taken} taken up.`),
          );
        }
      }
      ctx.requestRender();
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
    /* Ergebnisse und Beschreibung                                     */
    /* -------------------------------------------------------------- */

    function updateReadouts(): void {
      const m = mode();
      const show = (key: string, v: string | null) => ctx.readout(key, v);
      for (const k of ['ox', 'red', 'ges', 'eu', 'bil', 'zeit', 'belag', 'score']) show(k, null);
      if (m === 'reaktion') {
        const re = rx();
        const f = factors(re);
        show('ox', eqText(halfOx(re, f.fo)));
        show('red', eqText(halfRed(re, f.fr)));
        show('ges', eqText(totalEq(re)));
        const st = sceneAt(sceneOf(re.id as ReactionId), prog);
        show('eu', `${st.transferred} / ${st.total}`);
      } else if (m === 'ausgleich') {
        const re = rx();
        const b = electronBalance(re, p.fo, p.fr);
        show('ox', eqText(halfOx(re, p.fo)));
        show('red', eqText(halfRed(re, p.fr)));
        show('bil', `${b.given} / ${b.taken}`);
        const eq = totalEqWith(re, p.fo, p.fr);
        show('ges', eq ? eqText(eq) : tx('noch nicht ausgeglichen', 'not balanced yet'));
      } else if (m === 'loesung') {
        const x = SALTS[p.sl as SaltId];
        const eqs = saltEquations(x);
        show('zeit', `${ctx.fmt.fixed(minutes, 0)} min`);
        show('belag', `${ctx.fmt.fixed(saltExtent(x, minutes) * 100, 0)} %`);
        if (eqs) {
          show('ox', eqText(eqs.ox));
          show('red', eqText(eqs.red));
          show('ges', eqText(eqs.ionic));
        } else show('ges', tx('keine Reaktion', 'no reaction'));
      } else if (m === 'vergleich') {
        const [a, b] = PAIRS[p.vp as PairId];
        show('ox', `${eqText(halfOx(REACTIONS[a]))}; ${eqText(halfOx(REACTIONS[b]))}`);
      } else show('score', `${score.right} / ${score.all}`);
    }

    function describe(): string {
      const m = mode();
      if (m === 'reaktion') {
        const re = rx();
        if (ctx.isHidden('ges')) return `${re.name[lang()]}. ${stageName(prog)[lang()]}.`;
        return `${re.name[lang()]}: ${eqText(totalEq(re))}. ${tx('Oxidation', 'Oxidation')}: ${eqText(halfOx(re))}. ${tx('Reduktion', 'Reduction')}: ${eqText(halfRed(re))}. ${stageName(prog)[lang()]}.`;
      }
      if (m === 'ausgleich') {
        const re = rx();
        const b = electronBalance(re, p.fo, p.fr);
        return tx(
          `${re.name.de}: Oxidation mal ${p.fo}, Reduktion mal ${p.fr}. ${b.given} Elektronen abgegeben, ${b.taken} aufgenommen${b.balanced ? ' – ausgeglichen.' : '.'}`,
          `${re.name.en}: oxidation times ${p.fo}, reduction times ${p.fr}. ${b.given} electrons given off, ${b.taken} taken up${b.balanced ? ' – balanced.' : '.'}`,
        );
      }
      if (m === 'loesung') {
        const x = SALTS[p.sl as SaltId];
        return `${x.name[lang()]}, ${ctx.fmt.fixed(minutes, 0)} min.${ctx.isHidden('ges') ? '' : ` ${x.observation[lang()]}`}`;
      }
      if (m === 'vergleich') {
        const [a, b] = PAIRS[p.vp as PairId];
        if (ctx.isHidden('ox')) return `${REACTIONS[a].name[lang()]}; ${REACTIONS[b].name[lang()]}.`;
        return `${eqText(totalEq(REACTIONS[a]))}; ${eqText(totalEq(REACTIONS[b]))}. ${tx('Beides ist eine Oxidation des Metalls.', 'Both are oxidations of the metal.')}`;
      }
      return task.text[lang()];
    }

    ctx.clock.onChange((playing) => {
      if (!playing) return;
      // am Ende angekommen: von vorn
      if ((mode() === 'reaktion' || mode() === 'vergleich') && prog >= 2) prog = 0;
      if (mode() === 'loesung' && minutes >= MAX_MIN) minutes = 0;
    });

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
        if (fresh || changed.has('st')) prog = p.st;
        if (fresh || changed.has('min')) minutes = p.min;
        if (changed.has('r')) picked = -1;
        if (changed.has('sl') && source === 'input') minutes = p.min;
        const m = mode();
        const key = { reaktion: 'canvasReaktion', ausgleich: 'canvasAusgleich', loesung: 'canvasLoesung', vergleich: 'canvasVergleich', ueben: 'canvasQuiz' }[m];
        surface.canvas.setAttribute('aria-label', `${ctx.t(key)}. ${describe()}`);
        updateReadouts();
      },
      action(id) {
        if (id === 'check') runCheck();
        else if (id === 'next') {
          ctx.set({ qn: p.qn >= 999 ? 1 : p.qn + 1, qa: '' });
          return;
        } else if (id === 'start') {
          if (mode() === 'loesung') {
            minutes = 0;
            ctx.set({ min: 0 });
          } else {
            prog = 0;
            ctx.set({ st: 0 });
          }
          picked = -1;
          if (prefersReducedMotion()) {
            if (mode() === 'loesung') {
              minutes = MAX_MIN;
              ctx.set({ min: MAX_MIN });
            } else {
              prog = 2;
              ctx.set({ st: 2 });
            }
          } else ctx.clock.play();
        } else if (id === 'kgv') {
          const f = factors(rx());
          ctx.set({ fo: f.fo, fr: f.fr });
          ctx.announce(
            tx(
              `Kleinstes gemeinsames Vielfaches: ${f.n} Elektronen. Oxidation mal ${f.fo}, Reduktion mal ${f.fr}.`,
              `Least common multiple: ${f.n} electrons. Oxidation times ${f.fo}, reduction times ${f.fr}.`,
            ),
          );
        }
        updateReadouts();
        ctx.requestRender();
      },
      tick(dt) {
        const d = Math.min(dt, 0.05);
        time += d;
        const m = mode();
        if (m === 'reaktion' || m === 'vergleich') {
          if (prog < 2) {
            const before = prog;
            prog = Math.min(2, prog + d * STAGE_SPEED);
            if (before < 1 && prog >= 1) ctx.announce(tx('Alle Elektronen sind übergegangen.', 'All electrons have been transferred.'));
            if (prog >= 2) {
              ctx.set({ st: 2 });
              ctx.announce(stageName(2)[lang()]);
            }
          }
          updateReadouts();
        } else if (m === 'loesung') {
          if (minutes < MAX_MIN) {
            minutes = Math.min(MAX_MIN, minutes + d * MIN_SPEED);
            if (minutes >= MAX_MIN) ctx.set({ min: MAX_MIN });
          }
          updateReadouts();
        }
      },
      render() {
        const W = surface.width;
        const H = surface.height;
        surface.begin();
        if (mode() !== 'ueben') sheet.leave();
        const m = mode();
        if (m === 'reaktion') drawReactionView(W, H);
        else if (m === 'ausgleich') drawBalanceView(W, H);
        else if (m === 'loesung') drawSaltView(W, H);
        else if (m === 'vergleich') drawCompareView(W, H);
        else drawQuiz(W, H);
        if (m !== 'ueben') keyTargets();
      },
      destroy: () => surface.destroy(),
    };
  },
});
