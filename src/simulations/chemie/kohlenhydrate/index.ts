import { defineSimulation, drawImageFit, prefersReducedMotion, roundRect, Surface, withAlpha } from '../../../sim-core';
import { drawTestTube, type ChemTheme } from '../../../sim-core/chem';
import {
  betaShare,
  BETA_EQ,
  checkTask,
  diById,
  DISACCHARIDES,
  fischerRows,
  halfLife,
  haworth,
  KIND_NAME,
  oligoMass,
  POLY_INFO,
  POLYS,
  ringName,
  rotation,
  ROT_ALPHA,
  ROT_BETA,
  ROT_EQ,
  SAMPLE_NAME,
  SAMPLES,
  stereoCenters,
  sugarById,
  SUGARS,
  taskFor,
  TEST_IDS,
  testResult,
  TESTS,
  type Anomer,
  type CarbTask,
  type PolyId,
  type RingAtom,
  type Sugar,
  type Test,
} from './model';

const L = (de: string, en: string) => ({ de, en });

type Mode = 'mono' | 'mut' | 'di' | 'poly' | 'nachweis' | 'ueben';

const T_MAX = 300;

/**
 * Kohlenhydrate: Fischer- und Haworth-Formel, Mutarotation der Glucose,
 * Disaccharide mit glycosidischer Bindung, Polysaccharide und Nachweise.
 */
export default defineSimulation({
  id: 'kohlenhydrate',
  layout: { aspect: 1.55, aspectNarrow: 0.62 },
  images: {
    zucker: 'zuckerwuerfel.webp',
    kartoffel: 'kartoffel.webp',
    watte: 'watte.webp',
    // Fotos (Runde 20): Traubenzucker, Honig (Monosaccharide), Gerstenmalz (Maltose)
    traubenzucker: 'traubenzucker.webp',
    honig: 'honig.webp',
    malz: 'malz.webp',
  },
  animated: true,
  animatedIf: (v) => v.mode === 'mut' && !!v.ab,
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'mono', label: L('Monosaccharide', 'Monosaccharides') },
        { value: 'mut', label: L('Mutarotation', 'Mutarotation') },
        { value: 'di', label: L('Disaccharide', 'Disaccharides') },
        { value: 'poly', label: L('Polysaccharide', 'Polysaccharides') },
        { value: 'nachweis', label: L('Nachweise', 'Tests') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'mono',
    },
    { key: 'zu', type: 'choice', label: L('Zucker', 'Sugar'), options: SUGARS.map((s) => ({ value: s.id, label: s.name })), default: 'glc', visibleIf: (v) => v.mode === 'mono' },
    {
      key: 'fm',
      type: 'choice',
      label: L('Ringform', 'Ring form'),
      options: [
        { value: 'alpha', label: L('α-Form', 'α form') },
        { value: 'beta', label: L('β-Form', 'β form') },
      ],
      default: 'beta',
      visibleIf: (v) => v.mode === 'mono',
    },
    {
      key: 'sa',
      type: 'choice',
      label: L('Gelöst wird', 'Dissolved'),
      options: [
        { value: 'alpha', label: L('reine α-Glucose', 'pure α-glucose') },
        { value: 'beta', label: L('reine β-Glucose', 'pure β-glucose') },
      ],
      default: 'alpha',
      visibleIf: (v) => v.mode === 'mut',
    },
    { key: 'tm', type: 'number', label: L('Zeit nach dem Lösen in min', 'Time after dissolving in min'), min: 0, max: T_MAX, step: 1, default: 0, visibleIf: (v) => v.mode === 'mut' },
    { key: 'ab', type: 'boolean', label: L('Abspielen', 'Play'), default: false, visibleIf: (v) => v.mode === 'mut' },
    { key: 'dz', type: 'choice', label: L('Disaccharid', 'Disaccharide'), options: DISACCHARIDES.map((d) => ({ value: d.id, label: d.name })), default: 'mal', visibleIf: (v) => v.mode === 'di' },
    { key: 'pz', type: 'choice', label: L('Polysaccharid', 'Polysaccharide'), options: POLYS.map((k) => ({ value: k, label: POLY_INFO[k].name })), default: 'amylose', visibleIf: (v) => v.mode === 'poly' },
    {
      key: 'tst',
      type: 'choice',
      label: L('Nachweis', 'Test'),
      options: TEST_IDS.map((k) => ({ value: k, label: TESTS[k].name })),
      default: 'fehling',
      visibleIf: (v) => v.mode === 'nachweis',
    },
    { key: 'hy', type: 'boolean', label: L('vorher mit Säure hydrolysiert', 'hydrolysed with acid first'), default: false, visibleIf: (v) => v.mode === 'nachweis' || v.mode === 'di' },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 12, placeholder: L('eine Zahl', 'a number'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  actions: [
    { id: 'flip', label: L('α ↔ β wechseln', 'Switch α ↔ β'), primary: true, visibleIf: (v) => v.mode === 'mono' },
    { id: 'restart', label: L('Neu lösen', 'Dissolve again'), primary: true, visibleIf: (v) => v.mode === 'mut' },
    { id: 'nextPoly', label: L('Nächstes Polysaccharid', 'Next polysaccharide'), primary: true, visibleIf: (v) => v.mode === 'poly' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'next', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'mono'
      ? L('Regel: Was in der Fischer-Projektion rechts steht, zeigt im Ring nach unten. Die OH-Gruppe am C5 schließt den Ring.', 'Rule: what is on the right in the Fischer projection points down in the ring. The OH group at C5 closes the ring.')
      : v.mode === 'mut'
        ? L('Löse reine α- oder β-Glucose und beobachte den Drehwinkel. Beide enden beim selben Wert.', 'Dissolve pure α- or β-glucose and watch the angle of rotation. Both end at the same value.')
        : v.mode === 'di'
          ? L('Achte darauf, ob ein anomeres C-Atom frei bleibt: Nur dann wirkt der Zucker reduzierend.', 'Check whether an anomeric carbon stays free: only then is the sugar reducing.')
          : v.mode === 'poly'
            ? L('Gleicher Baustein Glucose – andere Bindung, andere Gestalt.', 'Same building block glucose – different bond, different shape.')
            : v.mode === 'nachweis'
              ? L('Vergleiche die Proben, dann schalte die Hydrolyse ein.', 'Compare the samples, then switch on hydrolysis.')
              : L('Bei Auswahlaufgaben gibst du die Nummer der richtigen Antwort ein.', 'For choice tasks, enter the number of the right answer.'),
  readouts: [
    { key: 'M', label: L('molare Masse', 'molar mass') },
    { key: 'rot', label: L('spezifische Drehung', 'specific rotation') },
  ],
  presets: [
    { id: 'glucose', label: L('β-Glucose: Fischer und Haworth', 'β-glucose: Fischer and Haworth'), values: { mode: 'mono', zu: 'glc', fm: 'beta' } },
    { id: 'fructose', label: L('Fructose als Fünfring', 'Fructose as five-membered ring'), values: { mode: 'mono', zu: 'fru', fm: 'beta' } },
    { id: 'mutarotation', label: L('Mutarotation abspielen', 'Play mutarotation'), values: { mode: 'mut', sa: 'alpha', tm: 0, ab: true } },
    { id: 'saccharose', label: L('Saccharose (nicht reduzierend)', 'Sucrose (non-reducing)'), values: { mode: 'di', dz: 'sac', hy: false } },
    { id: 'cellulose', label: L('Cellulose', 'Cellulose'), values: { mode: 'poly', pz: 'cellulose' } },
    { id: 'fehling', label: L('Fehling-Probe', 'Fehling’s test'), values: { mode: 'nachweis', tst: 'fehling', hy: false } },
    { id: 'quiz', label: L('Üben', 'Practice'), values: { mode: 'ueben', qn: 1, qa: '' } },
  ],
  strings: {
    de: {
      canvas: 'Kohlenhydrate',
      canvasMono: 'Fischer-Projektion eines Monosaccharids neben seiner Ringform in der Haworth-Formel',
      canvasMut: 'Drehwinkel einer Glucoselösung über der Zeit mit den Anteilen von α- und β-Glucose',
      canvasDi: 'Zwei Zuckerringe, verbunden durch eine glycosidische Bindung',
      canvasPoly: 'Schema eines Polysaccharids aus Glucose-Bausteinen',
      canvasTests: 'Fünf Reagenzgläser mit dem Ergebnis des gewählten Nachweises',
      canvasQuiz: 'Übungsaufgabe zu Kohlenhydraten',
    },
    en: {
      canvas: 'Carbohydrates',
      canvasMono: 'Fischer projection of a monosaccharide next to its ring form in the Haworth formula',
      canvasMut: 'Angle of rotation of a glucose solution over time with the shares of α- and β-glucose',
      canvasDi: 'Two sugar rings linked by a glycosidic bond',
      canvasPoly: 'Diagram of a polysaccharide made of glucose units',
      canvasTests: 'Five test tubes with the result of the chosen test',
      canvasQuiz: 'Practice task on carbohydrates',
    },
  },

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas'));
    surface.autoZoom(720, 460);
    const p = ctx.params;
    const tx = (de: string, en: string) => (ctx.lang === 'de' ? de : en);
    const th = (): ChemTheme => ctx.theme;
    const mode = () => p.mode as Mode;
    const lang = () => ctx.lang;
    const num = (x: number, d: number) => ctx.fmt.fixed(x, d);

    let task: CarbTask = taskFor(1);
    let verdict: boolean | null = null;
    let tries = 0;
    let badInput = false;
    let score = { right: 0, all: 0 };
    let tNow = 0;

    const ohCol = () => th().series[4]!;
    const coCol = () => th().series[0]!;

    /* -------------------------------------------------------------- */
    /* Zeichenhilfen                                                  */
    /* -------------------------------------------------------------- */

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

    function fitSize(t: string, size: number, weight: number, maxW: number): number {
      const g = surface.g;
      g.save();
      g.font = `${weight} ${size}px ${th().font}`;
      const w = g.measureText(t).width;
      g.restore();
      return w > maxW ? Math.max(8, Math.floor((size * maxW) / w)) : size;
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

    /** Höhe, die para() für den Text bräuchte (ohne zu zeichnen) */
    function paraHeight(t: string, maxW: number, fs: number, weight = 500): number {
      const g = surface.g;
      g.save();
      g.font = `${weight} ${fs}px ${th().font}`;
      let n = 0;
      for (const pa of t.split('\n')) {
        let line = '';
        for (const word of pa.split(' ')) {
          const next = line ? `${line} ${word}` : word;
          if (g.measureText(next).width > maxW && line) {
            n++;
            line = word;
          } else line = next;
        }
        n++;
      }
      g.restore();
      return n * fs * 1.38;
    }

    /** Text mit Hintergrund (verdeckt Linien darunter) */
    function label(t: string, x: number, y: number, fs: number, color: string, weight = 700): void {
      const g = surface.g;
      g.save();
      g.font = `${weight} ${fs}px ${th().font}`;
      const w = g.measureText(t).width;
      g.fillStyle = th().bg;
      g.fillRect(x - w / 2 - 2, y - fs * 0.62, w + 4, fs * 1.24);
      g.restore();
      text(t, x, y, { size: fs, weight, align: 'center', base: 'middle', color });
    }

    /** Fischer-Projektion; liefert die Unterkante */
    function drawFischer(s: Sugar, cx: number, top: number, rh: number, fs: number): number {
      const g = surface.g;
      const t = th();
      const rows = fischerRows(s);
      const arm = fs * 2.1;
      const bottom = top + (rows.length - 1) * rh;
      g.save();
      g.strokeStyle = t.text;
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(cx, top);
      g.lineTo(cx, bottom);
      g.stroke();
      const lastStereo = rows.reduce((k, r, i) => (r.oh ? i : k), 0);
      rows.forEach((r, i) => {
        const y = top + i * rh;
        if (r.oh) {
          g.beginPath();
          g.moveTo(cx - arm, y);
          g.lineTo(cx + arm, y);
          g.stroke();
          const ring = i === lastStereo;
          const left = r.oh === 'L' ? 'HO' : 'H';
          const right = r.oh === 'R' ? 'OH' : 'H';
          text(left, cx - arm - 4, y, { size: fs, weight: 700, align: 'right', base: 'middle', color: r.oh === 'L' ? (ring ? ohCol() : t.text) : t.muted });
          text(right, cx + arm + 4, y, { size: fs, weight: 700, align: 'left', base: 'middle', color: r.oh === 'R' ? (ring ? ohCol() : t.text) : t.muted });
        } else {
          const carbonyl = r.label === 'CHO' || r.label === 'C=O';
          label(r.label!, cx, y, fs, carbonyl ? coCol() : t.text, carbonyl ? 800 : 700);
        }
        text(`C${r.c}`, cx - arm - fs * 3.1, y, { size: fs * 0.62, weight: 700, align: 'right', base: 'middle', color: t.muted });
      });
      g.restore();
      return bottom;
    }

    interface RingOpts {
      mirror?: boolean;
      flip?: boolean;
      /** Substituenten weglassen (Index, Richtung) – für Brücken */
      hide?: { i: number; dir: 'up' | 'down' }[];
      markAnomer?: boolean;
      fs: number;
    }
    interface RingEnd {
      x: number;
      y: number;
      up: number;
      down: number;
    }

    /** Haworth-Formel um (cx, cy); R = halbe Breite */
    function drawRing(atoms: RingAtom[], cx: number, cy: number, R: number, o: RingOpts): RingEnd[] {
      const g = surface.g;
      const t = th();
      const six = atoms.length === 6;
      const base = six
        ? [
            [0.55, -0.38],
            [1, 0],
            [0.5, 0.4],
            [-0.5, 0.4],
            [-1, 0],
            [-0.55, -0.38],
          ]
        : [
            [0, -0.44],
            [0.82, -0.02],
            [0.5, 0.42],
            [-0.5, 0.42],
            [-0.82, -0.02],
          ];
      const pts = base.map(([x, y]) => ({ x: cx + (o.mirror ? -x! : x!) * R, y: cy + y! * R }));
      const sl = R * 0.52;
      const ends: RingEnd[] = pts.map((q) => ({ x: q.x, y: q.y, up: q.y - sl, down: q.y + sl }));
      // Kanten; Vorderkante dick
      g.save();
      g.lineJoin = 'round';
      g.strokeStyle = t.text;
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i]!;
        const b = pts[(i + 1) % pts.length]!;
        const front = a.y > cy + R * 0.3 && b.y > cy + R * 0.3;
        const side = !front && (a.y > cy + R * 0.3 || b.y > cy + R * 0.3);
        g.lineWidth = front ? 6 : side ? 3.5 : 2;
        g.beginPath();
        g.moveTo(a.x, a.y);
        g.lineTo(b.x, b.y);
        g.stroke();
      }
      // Substituenten
      g.lineWidth = 1.8;
      atoms.forEach((a, i) => {
        if (a.label === 'O') return;
        const q = pts[i]!;
        const up = o.flip ? a.down : a.up;
        const down = o.flip ? a.up : a.down;
        for (const [dir, lab] of [
          ['up', up],
          ['down', down],
        ] as const) {
          if (!lab) continue;
          // H-Atome am Ring weglassen (vereinfachte Haworth-Formel), nur am anomeren C zeigen
          if (lab === 'H' && !a.anomeric) continue;
          if (o.hide?.some((h) => h.i === i && h.dir === dir)) continue;
          const yEnd = dir === 'up' ? q.y - sl : q.y + sl;
          g.beginPath();
          g.moveTo(q.x, q.y);
          g.lineTo(q.x, dir === 'up' ? yEnd + o.fs * 0.55 : yEnd - o.fs * 0.55);
          g.stroke();
          const isOH = lab === 'OH';
          text(lab, q.x, yEnd, { size: o.fs, weight: 700, align: 'center', base: 'middle', color: isOH && a.anomeric ? ohCol() : lab === 'H' ? t.muted : t.text });
        }
        text(a.label, q.x + (q.x >= cx ? 5 : -5), q.y + (q.y < cy ? -6 : 10), { size: o.fs * 0.6, weight: 700, align: q.x >= cx ? 'left' : 'right', base: 'middle', color: t.muted });
      });
      g.restore();
      // Ring-O
      const oq = pts[0]!;
      g.save();
      g.fillStyle = t.bg;
      g.beginPath();
      g.arc(oq.x, oq.y, o.fs * 0.62, 0, Math.PI * 2);
      g.fill();
      g.restore();
      text('O', oq.x, oq.y + 0.5, { size: o.fs, weight: 800, align: 'center', base: 'middle', color: coCol() });
      if (o.markAnomer) {
        const k = atoms.findIndex((a) => a.anomeric);
        const q = pts[k]!;
        g.save();
        g.strokeStyle = ohCol();
        g.fillStyle = withAlpha(ohCol(), 0.15);
        g.lineWidth = 2;
        g.beginPath();
        g.arc(q.x, q.y, o.fs * 0.6, 0, Math.PI * 2);
        g.fill();
        g.stroke();
        g.restore();
      }
      return ends;
    }

    function arrow(x1: number, y1: number, x2: number, y2: number, col: string, both = false): void {
      const g = surface.g;
      g.save();
      g.strokeStyle = col;
      g.fillStyle = col;
      g.lineWidth = 2.2;
      g.beginPath();
      g.moveTo(x1, y1);
      g.lineTo(x2, y2);
      g.stroke();
      const head = (x: number, y: number, ang: number) => {
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x - 10 * Math.cos(ang - 0.4), y - 10 * Math.sin(ang - 0.4));
        g.lineTo(x - 10 * Math.cos(ang + 0.4), y - 10 * Math.sin(ang + 0.4));
        g.closePath();
        g.fill();
      };
      const ang = Math.atan2(y2 - y1, x2 - x1);
      head(x2, y2, ang);
      if (both) head(x1, y1, ang + Math.PI);
      g.restore();
    }

    /* -------------------------------------------------------------- */
    /* Monosaccharide                                                 */
    /* -------------------------------------------------------------- */

    function drawMono(W: number, H: number): void {
      const t = th();
      const narrow = W < 600;
      const pad = narrow ? 12 : 20;
      const s = sugarById(p.zu);
      const a = (p.fm === 'alpha' ? 'alpha' : 'beta') as Anomer;
      const head = `${s.name[lang()]} · ${KIND_NAME(s)[lang()]} · ${s.formula}`;
      // Alltagsfoto oben rechts (Glucose: Traubenzucker, Fructose: Honig)
      const photoKey = s.id === 'glc' ? 'traubenzucker' : s.id === 'fru' ? 'honig' : '';
      const photo = photoKey ? (ctx.images.get(photoKey) as (CanvasImageSource & { width: number; height: number }) | null) : null;
      const ps = photo && photo.width > 0 ? (narrow ? 44 : 72) : 0;
      if (ps) drawImageFit(surface.g, photo!, { x: W - pad - ps, y: narrow ? pad - 6 : pad - 4, w: ps, h: ps });
      const textW = W - 2 * pad - (ps ? ps + 8 : 0);
      text(head, pad, pad + 14, { size: fitSize(head, narrow ? 15 : 19, 800, textW), weight: 800, color: t.series[0] });
      text(s.source[lang()], pad, pad + (narrow ? 34 : 38), { size: fitSize(s.source[lang()], narrow ? 12 : 13, 600, textW), weight: 600, color: t.muted });
      const fs = narrow ? 13 : 16;
      const rows = fischerRows(s).length;
      if (narrow) {
        const rh = 30;
        const top = pad + 72;
        text(tx('Fischer-Projektion (Kette)', 'Fischer projection (chain)'), W * 0.27, top - 14, { size: 11.5, weight: 700, align: 'center', color: t.muted });
        drawFischer(s, W * 0.27, top + 8, rh, fs);
        const ry = top + 8 + ((rows - 1) * rh) / 2;
        arrow(W * 0.5, ry, W * 0.58, ry, t.muted);
        drawRing(haworth(s, a), W * 0.78, ry, Math.min(64, W * 0.15), { fs: fs - 1, markAnomer: true });
        text(ringName(s, a, lang()), W * 0.78, top - 14, { size: fitSize(ringName(s, a, lang()), 12.5, 800, W * 0.42), weight: 800, align: 'center', color: t.series[1] });
        let y = top + 8 + (rows - 1) * rh + 44;
        y = para(ringText(s, a), pad, y, W - 2 * pad, 12.5);
        return;
      }
      // mittlere Breite (z. B. 700-px-Fenster): keine Stichpunkt-Spalte rechts (zu schmal, lag über Ring und Regel),
      // stattdessen steht der Kreis-Hinweis in der Regel unten; die Kette wird etwas niedriger
      const medium = W < 900;
      const rh = medium ? Math.max(24, Math.min(48, (H - pad - 96 - 96) / (rows - 1))) : Math.min(48, (H - 190) / (rows - 1));
      const top = pad + 96;
      const fx = W * 0.2;
      if (medium) {
        text(tx('Fischer-Projektion (offene Kette)', 'Fischer projection (open chain)'), fx, top - 30, { size: 13, weight: 700, align: 'center', color: t.muted });
        const bottom = drawFischer(s, fx, top, rh, fs);
        const ry = (top + bottom) / 2;
        arrow(W * 0.38, ry, W * 0.5, ry, t.muted, true);
        text(tx('Ringschluss', 'ring closure'), W * 0.44, ry - 12, { size: 12, weight: 700, align: 'center', color: t.muted });
        const rx = W * 0.72;
        const hw = `${tx('Haworth-Formel', 'Haworth formula')}: ${ringName(s, a, lang())}`;
        text(hw, rx, top - 30, { size: fitSize(hw, 13, 800, 2 * (W - pad - rx)), weight: 800, align: 'center', color: t.series[1] });
        drawRing(haworth(s, a), rx, ry, Math.min(90, W * 0.13), { fs, markAnomer: true });
        const circle = tx(`Kreis: anomeres C-Atom (${a === 'alpha' ? 'α: OH unten' : 'β: OH oben'}).`, `Circle: anomeric carbon (${a === 'alpha' ? 'α: OH down' : 'β: OH up'}).`);
        para(`${circle} ${ringText(s, a)}`, pad, bottom + 34, W - 2 * pad, 12.5, { color: t.text });
        return;
      }
      text(tx('Fischer-Projektion (offene Kette)', 'Fischer projection (open chain)'), fx, top - 30, { size: 13, weight: 700, align: 'center', color: t.muted });
      const bottom = drawFischer(s, fx, top, rh, fs);
      const ry = (top + bottom) / 2;
      arrow(W * 0.36, ry, W * 0.46, ry, t.muted, true);
      text(tx('Ringschluss', 'ring closure'), W * 0.41, ry - 12, { size: 12, weight: 700, align: 'center', color: t.muted });
      const rx = W * 0.62;
      text(`${tx('Haworth-Formel', 'Haworth formula')}: ${ringName(s, a, lang())}`, rx, top - 30, { size: 13, weight: 800, align: 'center', color: t.series[1] });
      drawRing(haworth(s, a), rx, ry, Math.min(110, W * 0.13), { fs, markAnomer: true });
      // Erklärung rechts
      const ex = W * 0.8;
      let y = top - 10;
      const bullets: [string, string][] = [
        [tx(`${s.kind === 'aldose' ? 'Aldehydgruppe' : 'Ketogruppe'} und Ring-O`, `${s.kind === 'aldose' ? 'aldehyde group' : 'keto group'} and ring O`), coCol()],
        [tx(`OH-Gruppe am C${s.kind === 'aldose' ? s.carbons - 1 : 5} greift das C${s.kind === 'aldose' ? 1 : 2} an (Halbacetal)`, `OH group at C${s.kind === 'aldose' ? s.carbons - 1 : 5} attacks C${s.kind === 'aldose' ? 1 : 2} (hemiacetal)`), ohCol()],
        [tx(`Kreis: anomeres C-Atom; ${a === 'alpha' ? 'α: OH unten' : 'β: OH oben'}`, `Circle: anomeric carbon; ${a === 'alpha' ? 'α: OH down' : 'β: OH up'}`), ohCol()],
        [tx(`${stereoCenters(s)} Stereozentren in der Kette; H-Atome am Ring weggelassen`, `${stereoCenters(s)} stereocentres in the chain; H atoms on the ring omitted`), t.text],
      ];
      for (const [b, c] of bullets) y = para(`• ${b}`, ex, y, W - ex - pad, 12.5, { color: c, weight: 600 }) + 4;
      para(ringText(s, a), pad, H - pad - 34, W - 2 * pad, 13.5, { color: t.text });
    }

    function ringText(s: Sugar, a: Anomer): string {
      return tx(
        `Regel: rechts in der Fischer-Projektion → unten im Ring. Die CH₂OH-Gruppe am C${s.carbons === 6 && s.kind === 'aldose' ? 5 : s.kind === 'ketose' ? 5 : 4} zeigt bei D-Zuckern nach oben. ${a === 'alpha' ? 'In der α-Form steht die neue OH-Gruppe auf der anderen Seite.' : 'In der β-Form steht die neue OH-Gruppe auf derselben Seite.'}`,
        `Rule: right in the Fischer projection → down in the ring. The CH₂OH group at C${s.carbons === 6 && s.kind === 'aldose' ? 5 : s.kind === 'ketose' ? 5 : 4} points up in D sugars. ${a === 'alpha' ? 'In the α form the new OH group is on the opposite side.' : 'In the β form the new OH group is on the same side.'}`,
      );
    }

    /* -------------------------------------------------------------- */
    /* Mutarotation                                                   */
    /* -------------------------------------------------------------- */

    function drawMut(W: number, H: number): void {
      const g = surface.g;
      const t = th();
      const narrow = W < 600;
      const pad = narrow ? 12 : 20;
      const start = (p.sa === 'beta' ? 'beta' : 'alpha') as Anomer;
      const b = betaShare(start, tNow);
      const rot = rotation(b);
      const head = tx('α-Glucose ⇌ offene Kette ⇌ β-Glucose', 'α-glucose ⇌ open chain ⇌ β-glucose');
      text(head, pad, pad + 14, { size: fitSize(head, narrow ? 15 : 18, 800, W - 2 * pad), weight: 800, color: t.series[0] });
      // Diagramm
      const gx = pad + 38;
      const gy = pad + 44;
      const gw = narrow ? W - gx - pad - 6 : W * 0.56 - gx;
      const gh = narrow ? H * 0.3 : H - gy - 70;
      const X = (m: number) => gx + (m / T_MAX) * gw;
      const Y = (r: number) => gy + gh - (r / 120) * gh;
      g.save();
      g.strokeStyle = withAlpha(t.text, 0.14);
      g.lineWidth = 1;
      for (let r = 0; r <= 120; r += 20) {
        g.beginPath();
        g.moveTo(gx, Y(r));
        g.lineTo(gx + gw, Y(r));
        g.stroke();
        text(`${r}°`, gx - 6, Y(r), { size: 10.5, weight: 500, align: 'right', base: 'middle', color: t.muted });
      }
      g.restore();
      for (let m = 0; m <= T_MAX; m += 60) text(String(m), X(m), gy + gh + 14, { size: 10.5, weight: 500, align: 'center', color: t.muted });
      text(tx('Zeit in min', 'time in min'), gx + gw, gy + gh + 29, { size: 11.5, weight: 700, align: 'right', color: t.muted });
      text(tx('spezifische Drehung', 'specific rotation'), gx - 30, gy - 10, { size: 11.5, weight: 700, color: t.muted });
      g.save();
      g.setLineDash([5, 4]);
      g.strokeStyle = t.series[4]!;
      g.lineWidth = 1.4;
      g.beginPath();
      g.moveTo(gx, Y(ROT_EQ));
      g.lineTo(gx + gw, Y(ROT_EQ));
      g.stroke();
      g.restore();
      text(`${tx('Gleichgewicht', 'equilibrium')} +${num(ROT_EQ, 1)}°`, gx + gw - 4, Y(ROT_EQ) - 7, { size: 11, weight: 800, align: 'right', color: t.series[4] });
      const curve = (st: Anomer, to: number, col: string, w: number) => {
        g.save();
        g.strokeStyle = col;
        g.lineWidth = w;
        g.beginPath();
        for (let m = 0; m <= to; m += 2) {
          const yy = Y(rotation(betaShare(st, m)));
          if (m === 0) g.moveTo(X(m), yy);
          else g.lineTo(X(m), yy);
        }
        g.lineTo(X(to), Y(rotation(betaShare(st, to))));
        g.stroke();
        g.restore();
      };
      const other: Anomer = start === 'alpha' ? 'beta' : 'alpha';
      curve(other, T_MAX, withAlpha(t.muted, 0.35), 1.5);
      curve(start, T_MAX, withAlpha(t.series[0]!, 0.25), 2);
      curve(start, tNow, t.series[0]!, 2.8);
      g.save();
      g.fillStyle = t.series[0]!;
      g.beginPath();
      g.arc(X(tNow), Y(rot), 5, 0, Math.PI * 2);
      g.fill();
      g.restore();
      // Anteile
      const bx = narrow ? pad : W * 0.62;
      const by = narrow ? gy + gh + 50 : gy + 6;
      const bw = narrow ? W - 2 * pad : W - bx - pad;
      text(`t = ${num(tNow, 0)} min · [α] = +${num(rot, 1)}°`, bx, by, { size: narrow ? 14 : 16, weight: 800, color: t.text });
      const barY = by + 16;
      const barH = 26;
      const wa = bw * (1 - b);
      g.save();
      g.fillStyle = t.series[0]!;
      g.fillRect(bx, barY, wa, barH);
      g.fillStyle = t.series[1]!;
      g.fillRect(bx + wa, barY, bw - wa, barH);
      g.restore();
      text(`α ${num((1 - b) * 100, 1)} %`, bx, barY + barH + 16, { size: 12.5, weight: 800, color: t.series[0] });
      text(`β ${num(b * 100, 1)} %`, bx + bw, barY + barH + 16, { size: 12.5, weight: 800, align: 'right', color: t.series[1] });
      // Polarimeter-Skala
      const dialR = narrow ? 34 : Math.min(60, bw * 0.22);
      const dx = bx + dialR + 4;
      const dy = barY + barH + 40 + dialR;
      g.save();
      g.strokeStyle = t.text;
      g.lineWidth = 2;
      g.beginPath();
      g.arc(dx, dy, dialR, 0, Math.PI * 2);
      g.stroke();
      g.strokeStyle = withAlpha(t.text, 0.3);
      g.setLineDash([4, 4]);
      g.beginPath();
      g.moveTo(dx, dy + dialR);
      g.lineTo(dx, dy - dialR);
      g.stroke();
      g.setLineDash([]);
      const ang = -Math.PI / 2 + (rot / 180) * Math.PI;
      g.strokeStyle = t.series[0]!;
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(dx - Math.cos(ang) * dialR, dy - Math.sin(ang) * dialR);
      g.lineTo(dx + Math.cos(ang) * dialR, dy + Math.sin(ang) * dialR);
      g.stroke();
      g.restore();
      const polText = tx(
        `Polarimeter: Die Schwingungsebene des Lichts wird um +${num(rot, 1)}° nach rechts gedreht (spezifische Drehung). Rein: α +${num(ROT_ALPHA, 1)}°, β +${num(ROT_BETA, 1)}°.`,
        `Polarimeter: the plane of polarised light is rotated by +${num(rot, 1)}° to the right (specific rotation). Pure: α +${num(ROT_ALPHA, 1)}°, β +${num(ROT_BETA, 1)}°.`,
      );
      // ist die Spalte neben der Skala zu schmal, steht der Text unter der Skala
      const besideW = W - (dx + dialR + 14) - pad;
      const below = !narrow && besideW < 180;
      const px = below ? bx : dx + dialR + 14;
      const py = para(polText, px, below ? dy + dialR + 22 : dy - dialR + 12, below ? bw : besideW, narrow ? 11.5 : 12.5);
      const note = tx(
        `Der Ring öffnet sich kurz zur Kette (unter 0,01 %) und schließt sich wieder – mal als α, mal als β. Halbwertszeit im Modell etwa ${num(halfLife(), 0)} min; Gleichgewicht ${num(BETA_EQ * 100, 0)} % β, weil dort alle großen Gruppen äquatorial stehen.`,
        `The ring briefly opens to the chain (below 0.01 %) and closes again – sometimes as α, sometimes as β. Half-life in the model about ${num(halfLife(), 0)} min; equilibrium ${num(BETA_EQ * 100, 0)} % β because there all large groups are equatorial.`,
      );
      const ny = Math.max(dy + dialR + 24, py + 6);
      // Hinweis nur, wenn er ganz in die Fläche passt (sonst endete er mitten im Satz)
      const nx = narrow ? pad : bx;
      const nw = narrow ? W - 2 * pad : bw;
      const nfs = narrow ? 11.5 : 12.5;
      if (ny + paraHeight(note, nw, nfs) - nfs * 0.38 <= H - 4) para(note, nx, ny, nw, nfs, { color: t.muted });
    }

    /* -------------------------------------------------------------- */
    /* Disaccharide                                                   */
    /* -------------------------------------------------------------- */

    function drawDi(W: number, H: number): void {
      const t = th();
      const narrow = W < 600;
      const pad = narrow ? 12 : 20;
      const d = diById(p.dz);
      const hy = !!p.hy;
      const u1 = sugarById(d.units[0]);
      const u2 = sugarById(d.units[1]);
      const head = `${d.name[lang()]}: ${u1.name[lang()].replace('D-', '')} + ${u2.name[lang()].replace('D-', '')} · ${d.bond}-${tx('glycosidisch', 'glycosidic')}`;
      text(head, pad, pad + 14, { size: fitSize(head, narrow ? 14 : 18, 800, W - 2 * pad), weight: 800, color: t.series[0] });
      const srcEnd = para(d.source[lang()], pad, pad + (narrow ? 33 : 37), W - 2 * pad, narrow ? 11.5 : 13, { weight: 600, color: t.muted });
      const R = narrow ? Math.min(54, W * 0.13) : Math.min(92, W * 0.11);
      const fs = narrow ? 11.5 : 15;
      const cy = (narrow ? pad + 130 : pad + 150) + Math.max(0, srcEnd - (pad + (narrow ? 33 : 37)) - (narrow ? 16 : 18));
      const gap = hy ? (narrow ? 3.3 : 3.6) : narrow ? 2.65 : 2.9;
      const x1 = W / 2 - (gap * R) / 2;
      const x2 = W / 2 + (gap * R) / 2;
      const isSac = d.id === 'sac';
      const a1 = haworth(u1, d.first);
      const a2 = haworth(u2, 'beta');
      const e1 = drawRing(a1, x1, cy, R, { fs, hide: hy ? [] : [{ i: 1, dir: d.first === 'alpha' ? 'down' : 'up' }] });
      const hide2 = hy ? [] : isSac ? [{ i: 1, dir: 'down' as const }] : [{ i: 4, dir: 'down' as const }];
      const e2 = drawRing(a2, x2, cy, R, { fs, mirror: isSac, flip: isSac, hide: hide2, markAnomer: !isSac });
      const g = surface.g;
      if (!hy) {
        // Brücke über ein O-Atom unterhalb der Ringe
        const s1 = e1[1]!;
        const s2 = isSac ? e2[1]! : e2[4]!;
        const ox = (s1.x + s2.x) / 2;
        const oy = Math.max(s1.down, s2.down) + R * 0.12;
        g.save();
        g.strokeStyle = t.series[1]!;
        g.lineWidth = 2.6;
        g.beginPath();
        if (d.first === 'alpha') g.moveTo(s1.x, s1.y);
        else {
          // β: Bindung geht vom C1 nach oben und dann seitlich herunter
          g.moveTo(s1.x, s1.y);
          g.lineTo(s1.x + R * 0.3, s1.y - R * 0.3);
          g.lineTo(s1.x + R * 0.55, s1.y + R * 0.1);
        }
        g.lineTo(ox - fs * 0.6, oy);
        g.moveTo(ox + fs * 0.6, oy);
        g.lineTo(s2.x, s2.y);
        g.stroke();
        g.restore();
        text('O', ox, oy, { size: fs + 2, weight: 800, align: 'center', base: 'middle', color: t.series[1] });
        text(`${d.bond}`, ox, oy + fs + 6, { size: fs - 1, weight: 800, align: 'center', base: 'middle', color: t.series[1] });
      } else {
        text('+ H₂O', W / 2, cy, { size: fs + 2, weight: 800, align: 'center', base: 'middle', color: t.series[2] });
      }
      const nameY = cy - R * 0.9 - fs * 1.9;
      text(ringName(u1, d.first, lang()), x1, nameY, { size: fitSize(ringName(u1, d.first, lang()), fs - 1, 700, W / 2 - pad), weight: 700, align: 'center', color: t.muted });
      const n2 = isSac ? ringName(u2, 'beta', lang()) : u2.name[lang()];
      text(n2, x2, nameY, { size: fitSize(n2, fs - 1, 700, W / 2 - pad), weight: 700, align: 'center', color: t.muted });
      let y = cy + R + (narrow ? 44 : 60);
      const fz = narrow ? 12.5 : 14;
      const red = hy
        ? tx(`Hydrolyse: Wasser spaltet die glycosidische Bindung. Es entstehen ${u1.name[lang()]} und ${u2.name[lang()]} – beide wirken reduzierend.`, `Hydrolysis: water splits the glycosidic bond. ${u1.name[lang()]} and ${u2.name[lang()]} are formed – both are reducing.`)
        : d.reducing
          ? tx(`Reduzierend: Das anomere C-Atom der zweiten Einheit (Kreis) ist frei. Der Ring kann sich öffnen, es entsteht eine Aldehydgruppe – Fehling und Tollens positiv.`, `Reducing: the anomeric carbon of the second unit (circle) is free. The ring can open and an aldehyde group forms – Fehling and Tollens positive.`)
          : tx('Nicht reduzierend: Beide anomeren C-Atome (C1 der Glucose, C2 der Fructose) stecken in der Bindung. Kein Ring kann sich öffnen – Fehling negativ.', 'Non-reducing: both anomeric carbons (C1 of glucose, C2 of fructose) are part of the bond. No ring can open – Fehling negative.');
      y = para(red, pad, y, Math.min(W - 2 * pad, 820), fz, { weight: 700, color: hy ? t.series[2] : d.reducing ? t.series[1] : t.series[3] }) + 4;
      y = para(
        tx(
          `Kondensation: 2 C₆H₁₂O₆ → C₁₂H₂₂O₁₁ + H₂O; M = 2 · 180,16 − 18,02 = ${num(oligoMass(2), 2)} g/mol.`,
          `Condensation: 2 C₆H₁₂O₆ → C₁₂H₂₂O₁₁ + H₂O; M = 2 · 180.16 − 18.02 = ${num(oligoMass(2), 2)} g/mol.`,
        ),
        pad,
        y,
        Math.min(W - 2 * pad, 820),
        fz,
        { color: t.muted },
      );
      // Zuckerwürfel (Haushaltszucker) bzw. Gerstenmalz (Maltose): nur, wenn unter dem Text Platz bleibt
      const cube = d.id === 'sac' ? (ctx.images.get('zucker') as (CanvasImageSource & { width: number; height: number }) | null) : d.id === 'mal' ? (ctx.images.get('malz') as (CanvasImageSource & { width: number; height: number }) | null) : null;
      if (cube) {
        const ps = Math.min(H - y - pad - 4, narrow ? 80 : 110);
        if (ps >= 44) drawImageFit(surface.g, cube, { x: W - pad - ps, y: H - pad - ps, w: ps, h: ps });
      }
    }

    /* -------------------------------------------------------------- */
    /* Polysaccharide                                                 */
    /* -------------------------------------------------------------- */

    function bead(x: number, y: number, r: number, col: string, alpha = 1, tick: -1 | 0 | 1 = 0): void {
      const g = surface.g;
      g.save();
      g.globalAlpha = alpha;
      g.fillStyle = withAlpha(col, 0.25);
      g.strokeStyle = col;
      g.lineWidth = 1.6;
      g.beginPath();
      for (let k = 0; k < 6; k++) {
        const a = (k * Math.PI) / 3;
        const px = x + r * Math.cos(a);
        const py = y + r * 0.8 * Math.sin(a);
        if (k === 0) g.moveTo(px, py);
        else g.lineTo(px, py);
      }
      g.closePath();
      g.fill();
      g.stroke();
      if (tick) {
        g.beginPath();
        g.moveTo(x, y + tick * r * 0.8);
        g.lineTo(x, y + tick * r * 1.3);
        g.stroke();
      }
      g.restore();
    }

    function drawPoly(W: number, H: number): void {
      const g = surface.g;
      const t = th();
      const narrow = W < 600;
      const pad = narrow ? 12 : 20;
      const id = (POLYS.includes(p.pz as PolyId) ? p.pz : 'amylose') as PolyId;
      const info = POLY_INFO[id];
      text(`${info.name[lang()]} · ${info.bond[lang()]}`, pad, pad + 14, { size: fitSize(`${info.name[lang()]} · ${info.bond[lang()]}`, narrow ? 15 : 19, 800, W - 2 * pad), weight: 800, color: t.series[0] });
      const ax = pad;
      const aw = narrow ? W - 2 * pad : W * 0.6;
      const ay = pad + 36;
      const ah = narrow ? H * 0.34 : H - ay - pad;
      const col = t.series[1]!;
      const r = narrow ? 8 : 11;
      if (id === 'amylose') {
        const n = Math.floor((aw - 2 * r) / (r * 1.1));
        const cy = ay + ah / 2;
        const A = Math.min(ah * 0.3, r * 4.2);
        const pos = Array.from({ length: n }, (_, i) => {
          const ph = (i * 2 * Math.PI) / 6;
          return { x: ax + r + i * r * 1.1, y: cy + A * Math.sin(ph), front: Math.cos(ph) > 0 };
        });
        g.save();
        g.strokeStyle = withAlpha(col, 0.5);
        g.lineWidth = 1.5;
        g.beginPath();
        pos.forEach((q, i) => (i ? g.lineTo(q.x, q.y) : g.moveTo(q.x, q.y)));
        g.stroke();
        g.restore();
        for (const q of pos) if (!q.front) bead(q.x, q.y, r, col, 0.4);
        // Iod-Kette in der Helix
        g.save();
        g.fillStyle = POLY_INFO.amylose.iodineColor!;
        for (let x = ax + r * 3; x < ax + aw - r * 3; x += r * 1.5) {
          g.beginPath();
          g.arc(x, cy, r * 0.42, 0, Math.PI * 2);
          g.fill();
        }
        g.restore();
        for (const q of pos) if (q.front) bead(q.x, q.y, r, col);
        text(tx('Iod (I₅⁻) in der Helix', 'iodine (I₅⁻) in the helix'), ax + aw / 2, cy + A + r * 2.6, { size: 12, weight: 700, align: 'center', color: POLY_INFO.amylose.iodineColor ?? t.text });
      } else if (id === 'cellulose') {
        const rows = narrow ? 3 : 4;
        const n = Math.floor(aw / (r * 2.3));
        const dy = ah / (rows + 0.5);
        for (let k = 0; k < rows; k++) {
          const y = ay + dy * (k + 0.75);
          if (k > 0) {
            g.save();
            g.strokeStyle = t.series[4]!;
            g.setLineDash([3, 3]);
            g.lineWidth = 1.2;
            for (let i = 0; i < n; i++) {
              const x = ax + r + i * r * 2.3;
              g.beginPath();
              g.moveTo(x, y - dy + r);
              g.lineTo(x, y - r);
              g.stroke();
            }
            g.restore();
          }
          g.save();
          g.strokeStyle = col;
          g.lineWidth = 1.6;
          g.beginPath();
          g.moveTo(ax + r, y);
          g.lineTo(ax + r + (n - 1) * r * 2.3, y);
          g.stroke();
          g.restore();
          for (let i = 0; i < n; i++) bead(ax + r + i * r * 2.3, y, r, col, 1, i % 2 ? 1 : -1);
        }
        text(tx('gestrichelt: Wasserstoffbrücken zwischen den Ketten', 'dashed: hydrogen bonds between chains'), ax, ay + ah - 2, { size: 11.5, weight: 700, color: t.series[4] });
      } else {
        const every = id === 'glykogen' ? 3 : 5;
        const step = r * 2.1;
        const maxDepth = id === 'glykogen' ? 3 : 2;
        const branchPts: { x: number; y: number }[] = [];
        let nBranch = 0;
        const chain = (x: number, y: number, dx: number, dyy: number, len: number, depth: number): void => {
          let px = x;
          let py = y;
          for (let i = 0; i < len; i++) {
            const nx = px + dx * step;
            const ny = py + dyy * step;
            if (nx < ax + r || nx > ax + aw - r || ny < ay + r || ny > ay + ah - r) return;
            g.save();
            g.strokeStyle = col;
            g.lineWidth = 1.4;
            g.beginPath();
            g.moveTo(px, py);
            g.lineTo(nx, ny);
            g.stroke();
            g.restore();
            bead(nx, ny, r, col);
            px = nx;
            py = ny;
            if (depth < maxDepth && i % every === every - 1 && i < len - 2) {
              const sgn = nBranch++ % 2 ? 1 : -1;
              branchPts.push({ x: nx, y: ny });
              chain(nx, ny, 0.72, sgn * 0.7, depth === 1 ? (id === 'glykogen' ? 6 : 8) : 3, depth + 1);
            }
          }
        };
        const len = Math.floor(aw / step) - 1;
        chain(ax, ay + ah / 2, 1, 0, len, 1);
        g.save();
        g.fillStyle = t.series[4]!;
        for (const b of branchPts) {
          g.beginPath();
          g.arc(b.x, b.y, r * 0.45, 0, Math.PI * 2);
          g.fill();
        }
        g.restore();
        text(tx('Punkt: Verzweigung α-1,6', 'dot: branch point α-1,6'), ax, ay + ah - 2, { size: 11.5, weight: 700, color: t.series[4] });
      }
      // Steckbrief
      const ix = narrow ? pad : W * 0.64;
      let y = narrow ? ay + ah + 24 : ay + 10;
      const iw = narrow ? W - 2 * pad : W - ix - pad;
      const fz = narrow ? 12 : 13.5;
      const rowsTxt: [string, string][] = [
        [tx('Gestalt', 'Shape'), info.shape[lang()]],
        [tx('Iodprobe', 'Iodine test'), info.iodine[lang()]],
        [tx('Aufgabe', 'Role'), info.role[lang()]],
      ];
      for (const [k, v] of rowsTxt) {
        text(k, ix, y, { size: fz, weight: 800, color: t.series[0] });
        y = para(v, ix, y + fz * 1.35, iw, fz) + 6;
      }
      const sw = 26;
      g.save();
      g.fillStyle = info.iodineColor ?? '#d9a24a';
      g.strokeStyle = t.text;
      g.lineWidth = 1;
      roundRect(g, ix, y, sw, sw, 5);
      g.fill();
      g.stroke();
      g.restore();
      text(tx('Farbe mit Iod-Lösung', 'colour with iodine solution'), ix + sw + 8, y + sw / 2, { size: 12, weight: 600, base: 'middle', color: t.muted });
      // Foto: Stärke (Kartoffel) bzw. Cellulose (Watte), wenn unter dem Steckbrief Platz bleibt
      const key = id === 'cellulose' ? 'watte' : id === 'amylose' || id === 'amylopektin' ? 'kartoffel' : '';
      const pimg = key ? (ctx.images.get(key) as (CanvasImageSource & { width: number; height: number }) | null) : null;
      if (pimg) {
        const ps = Math.min(H - (y + sw) - pad - 10, iw, 120);
        if (ps >= 44) drawImageFit(g, pimg, { x: ix + (iw - ps) / 2, y: y + sw + 8 + (H - (y + sw) - pad - 10 - ps) / 2, w: ps, h: ps });
      }
    }

    /* -------------------------------------------------------------- */
    /* Nachweise                                                      */
    /* -------------------------------------------------------------- */

    function drawTests(W: number, H: number): void {
      const t = th();
      const narrow = W < 600;
      const pad = narrow ? 12 : 20;
      const test = (p.tst in TESTS ? p.tst : 'fehling') as Test;
      const info = TESTS[test];
      const hy = !!p.hy;
      const tubeH = narrow ? H * 0.34 : H * 0.48;
      const head = `${info.name[lang()]}: ${info.reagent[lang()]}${hy ? tx(' · Proben vorher hydrolysiert', ' · samples hydrolysed first') : ''}`;
      const headEnd = para(head, pad, pad + 12, W - 2 * pad, narrow ? 12.5 : 14, { weight: 800 });
      const bottom = headEnd + 4 + tubeH;
      SAMPLES.forEach((s, i) => {
        const x = pad + ((W - 2 * pad) * (i + 0.5)) / SAMPLES.length;
        const pos = testResult(test, s, hy);
        drawTestTube(surface.g, { x, y: bottom, h: tubeH, theme: t, level: 0.45, liquid: pos ? info.pos : info.neg });
        text(SAMPLE_NAME[s][lang()], x, bottom + 18, { size: narrow ? 10.5 : 13, weight: 700, align: 'center', color: t.text });
        text(pos ? info.positive[lang()] : '–', x, bottom + 34, { size: narrow ? 10 : 12, weight: 800, align: 'center', color: pos ? t.series[1] : t.muted });
      });
      let y = bottom + (narrow ? 60 : 66);
      const fs = narrow ? 12.5 : 14;
      y = para(`${tx('Weist nach', 'Detects')}: ${info.detects[lang()]}`, pad, y, Math.min(W - 2 * pad, 820), fs + 0.5, { weight: 700, color: t.series[0] }) + 6;
      const note =
        test === 'fehling' || test === 'tollens'
          ? hy
            ? tx('Nach der Hydrolyse liegen Monosaccharide vor: Auch Saccharose und Stärke reagieren jetzt.', 'After hydrolysis, monosaccharides are present: sucrose and starch now react too.')
            : tx('Fructose reagiert auch: In alkalischer Lösung lagert sie sich in Aldosen um. Saccharose bleibt negativ – kein freies anomeres C-Atom.', 'Fructose reacts too: in alkaline solution it rearranges into aldoses. Sucrose stays negative – no free anomeric carbon.')
          : test === 'iod'
            ? hy
              ? tx('Die Stärke ist zu Glucose abgebaut: keine Helix, keine Blaufärbung mehr.', 'The starch has been broken down to glucose: no helix, no blue colour.')
              : tx('Nur Stärke färbt sich: Iod lagert sich in die Amylose-Helix ein. Zucker geben keine Färbung.', 'Only starch changes colour: iodine sits inside the amylose helix. Sugars give no colour.')
            : hy
              ? tx('Saccharose, Maltose und Stärke setzen nach der Hydrolyse Glucose frei.', 'Sucrose, maltose and starch release glucose after hydrolysis.')
              : tx('Das Enzym erkennt nur Glucose – Fructose und sogar Maltose bleiben negativ (Schlüssel-Schloss-Prinzip).', 'The enzyme recognises only glucose – fructose and even maltose stay negative (lock and key).');
      para(note, pad, y, Math.min(W - 2 * pad, 820), fs);
    }

    /* -------------------------------------------------------------- */
    /* Üben                                                           */
    /* -------------------------------------------------------------- */

    function drawQuiz(W: number, H: number): void {
      const g = surface.g;
      const t = th();
      const narrow = W < 600;
      const pad = narrow ? 18 : 32;
      const showW = task.show && !narrow ? W * 0.34 : 0;
      const maxW = Math.min(W - 2 * pad - showW, 760);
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
      if (task.show) {
        const s = sugarById(task.show.sugar);
        const chain = task.show.form === 'chain';
        if (narrow) {
          if (chain) {
            drawFischer(s, W / 2, y + 12, 24, 12);
            y += 12 + (fischerRows(s).length - 1) * 24 + 22;
          } else {
            drawRing(haworth(s, task.show.form as Anomer), W / 2, y + 62, 56, { fs: 12, markAnomer: true });
            y += 130;
          }
        } else if (chain) drawFischer(s, W - pad - showW / 2, pad + 40, Math.min(42, (H - 120) / 6), 15);
        else drawRing(haworth(s, task.show.form as Anomer), W - pad - showW / 2, pad + 40 + Math.min(110, H * 0.25), Math.min(115, showW * 0.36), { fs: 16, markAnomer: true });
        g.textAlign = 'left';
        g.textBaseline = 'top';
      }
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
      ctx.readout('M', m === 'mono' ? `${num(sugarById(p.zu).M, 2)} g/mol` : m === 'di' ? `${num(oligoMass(2), 2)} g/mol` : null);
      ctx.readout('rot', m === 'mut' ? `+${num(rotation(betaShare(p.sa === 'beta' ? 'beta' : 'alpha', tNow)), 1)}°` : null);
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
        if (fresh || changed.has('tm') || changed.has('sa')) tNow = p.tm;
        if (changed.has('ab') && p.ab && tNow >= T_MAX - 0.5) tNow = 0;
        const m = mode();
        surface.canvas.setAttribute('aria-label', ctx.t(m === 'mono' ? 'canvasMono' : m === 'mut' ? 'canvasMut' : m === 'di' ? 'canvasDi' : m === 'poly' ? 'canvasPoly' : m === 'nachweis' ? 'canvasTests' : 'canvasQuiz'));
        updateReadouts();
        if (m === 'mut' && p.ab && !prefersReducedMotion()) ctx.clock.play();
        else ctx.clock.pause();
      },
      action(id) {
        if (id === 'flip') {
          ctx.set({ fm: p.fm === 'alpha' ? 'beta' : 'alpha' });
          return;
        }
        if (id === 'nextPoly') {
          const k = POLYS.indexOf(p.pz as PolyId);
          ctx.set({ pz: POLYS[(k + 1) % POLYS.length]! });
          return;
        }
        if (id === 'restart') {
          tNow = 0;
          if (p.tm !== 0 || !p.ab) ctx.set({ tm: 0, ab: true });
          updateReadouts();
          ctx.requestRender();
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
      tick(dt) {
        if (mode() !== 'mut' || !p.ab) {
          ctx.clock.pause();
          return;
        }
        tNow = Math.min(T_MAX, tNow + Math.min(dt, 0.1) * 20);
        updateReadouts();
        if (tNow >= T_MAX) ctx.clock.pause();
      },
      render() {
        const W = surface.width;
        const H = surface.height;
        surface.begin();
        const m = mode();
        if (m === 'ueben') return drawQuiz(W, H);
        if (m === 'mut') return drawMut(W, H);
        if (m === 'di') return drawDi(W, H);
        if (m === 'poly') return drawPoly(W, H);
        if (m === 'nachweis') return drawTests(W, H);
        drawMono(W, H);
      },
      destroy: () => surface.destroy(),
    };
  },
});
