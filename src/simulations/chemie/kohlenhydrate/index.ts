import { defineSimulation, drawCard, drawImageFit, prefersReducedMotion, roundRect, Surface, TaskSheet, withAlpha } from '../../../sim-core';
import { atomColor, atomColorsFor, drawLabBench, drawModelStage, drawSphere, drawTestTube, drawTubeRack, fitTubeRack, liquidColor, mixColor, substanceColor, type ChemTheme } from '../../../sim-core/chem';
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
    milch: 'milch.webp',
    // Labortisch und Reagenzglasständer für die Nachweise
    bench: 'labortisch.webp',
    rack: 'staender-5.webp',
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
    const sheet = new TaskSheet(ctx, surface, (i) => ctx.set({ qa: String(i + 1) }));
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
      // Senkrechte an den Gruppen CHO, C=O und CH₂OH unterbrechen
      g.beginPath();
      for (let i = 1; i < rows.length; i++) {
        g.moveTo(cx, top + (i - 1) * rh + (rows[i - 1]!.oh ? 0 : fs * 0.72));
        g.lineTo(cx, top + i * rh - (rows[i]!.oh ? 0 : fs * 0.72));
      }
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
          text(r.label!, cx, y, { size: fs, weight: carbonyl ? 800 : 700, align: 'center', base: 'middle', color: carbonyl ? coCol() : t.text });
        }
        text(`C${r.c}`, cx - arm - fs * 3.1, y, { size: Math.max(11, fs * 0.72), weight: 700, align: 'right', base: 'middle', color: t.muted });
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
      // Ringfläche: vorn kräftiger, damit der Ring liegend wirkt
      const plane = g.createLinearGradient(0, cy - R * 0.45, 0, cy + R * 0.45);
      plane.addColorStop(0, withAlpha(t.series[0]!, t.dark ? 0.1 : 0.05));
      plane.addColorStop(1, withAlpha(t.series[0]!, t.dark ? 0.42 : 0.26));
      g.fillStyle = plane;
      g.beginPath();
      pts.forEach((q, i) => (i ? g.lineTo(q.x, q.y) : g.moveTo(q.x, q.y)));
      g.closePath();
      g.fill();
      g.strokeStyle = t.text;
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i]!;
        const b = pts[(i + 1) % pts.length]!;
        const front = a.y > cy + R * 0.3 && b.y > cy + R * 0.3;
        const side = !front && (a.y > cy + R * 0.3 || b.y > cy + R * 0.3);
        g.lineWidth = front ? 6 : side ? 3.5 : 2;
        // Am Ring-O endet die Linie vor dem Buchstaben
        const len = Math.hypot(b.x - a.x, b.y - a.y) || 1;
        const cut = (o.fs * 0.68) / len;
        const f0 = i === 0 ? cut : 0;
        const f1 = i === pts.length - 1 ? 1 - cut : 1;
        g.beginPath();
        g.moveTo(a.x + (b.x - a.x) * f0, a.y + (b.y - a.y) * f0);
        g.lineTo(a.x + (b.x - a.x) * f1, a.y + (b.y - a.y) * f1);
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
          // Fünfring: innen kürzer, sonst läge das OH auf der hinteren Kante
          const len = !six && dir === 'up' && q.y > cy ? sl * 0.8 : sl;
          const yEnd = dir === 'up' ? q.y - len : q.y + len;
          g.beginPath();
          g.moveTo(q.x, q.y);
          g.lineTo(q.x, dir === 'up' ? yEnd + o.fs * 0.55 : yEnd - o.fs * 0.55);
          g.stroke();
          const isOH = lab === 'OH';
          // CH₂OH seitlich am Fünfring nach außen schreiben, damit es den Ring nicht berührt
          const inner = !six && isOH && dir === 'up' && q.y > cy + R * 0.3;
          const side = !six && lab.length > 3 ? (q.x > cx ? -1 : 1) : inner ? (q.x > cx ? 1 : -1) : 0;
          text(inner && side > 0 ? 'HO' : lab, q.x + side * o.fs * 0.4, yEnd, { size: o.fs, weight: 700, align: side ? (side < 0 ? 'left' : 'right') : 'center', base: 'middle', color: isOH && a.anomeric ? ohCol() : lab === 'H' ? t.muted : t.text });
        }
        // Nummer: vorn, am anomeren C und an der Brücke in der Ringfläche, sonst außen
        const out = q.x >= cx ? 1 : -1;
        const front = q.y > cy + R * 0.3;
        const nfs = Math.max(11, o.fs * 0.68);
        const inside = front || (six && Math.abs(q.y - cy) < 1 && (out > 0 || !!o.hide?.some((h) => h.i === i)));
        const nx = front ? q.x - out * nfs * 0.8 : inside ? q.x - out * (o.fs * 0.6 + nfs * 0.55) : q.x + out * (a.anomeric ? o.fs * 0.6 + 4 : 5);
        const ny = front ? q.y - nfs * 0.95 : q.y + (q.y < cy - R * 0.1 ? -7 : inside || a.anomeric ? 0 : 9);
        text(a.label, nx, ny, { size: nfs, weight: 700, align: inside ? 'center' : out > 0 ? 'left' : 'right', base: 'middle', color: t.muted });
      });
      g.restore();
      // Ring-O
      const oq = pts[0]!;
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

    interface Box {
      x: number;
      y: number;
      w: number;
      h: number;
    }
    type Img = (CanvasImageSource & { width: number; height: number }) | null;
    const image = (key: string): Img => ctx.images.get(key) as Img;
    const frame = (W: number) => (W < 600 ? { narrow: true, pad: 8, gap: 8, inner: 14 } : { narrow: false, pad: 12, gap: 12, inner: 18 });
    const cap = (q: string): string => q.charAt(0).toUpperCase() + q.slice(1);
    /** Bühne mit Überschrift, Unterzeile und Foto oben rechts; gibt die Unterkante des Kopfes und die Fotobreite zurück */
    function drawStage(r: Box, title: string, sub: string, photo?: string): { top: number; pic: number } {
      const t = th();
      const { narrow, inner } = frame(surface.width);
      drawModelStage(surface.g, r, t, t.series[0]!);
      const img = photo ? image(photo) : null;
      const pic = img ? (narrow ? 62 : 104) : 0;
      const w = r.w - 2 * inner - (pic ? pic + 8 : 0);
      const size = narrow ? 18 : 23;
      title = cap(title);
      sub = sub.replace(/(^|\. )(\p{Ll})(?=\p{L})/gu, (_, a: string, b: string) => a + b.toUpperCase());
      text(title, r.x + inner, r.y + size + 8, { size: fitSize(title, size, 800, w), weight: 800, color: t.series[0] });
      const end = para(sub, r.x + inner, r.y + size + (narrow ? 26 : 31), w, narrow ? 12.5 : 14, { weight: 600, color: t.muted });
      if (img) drawImageFit(surface.g, img, { x: r.x + r.w - pic - 12, y: r.y + 10, w: pic, h: pic });
      return { top: end - 4, pic };
    }

    function drawMono(W: number, H: number): void {
      const t = th();
      const g = surface.g;
      const { narrow, pad, gap, inner } = frame(W);
      const s = sugarById(p.zu);
      const a = (p.fm === 'alpha' ? 'alpha' : 'beta') as Anomer;
      const full = W - 2 * pad;
      const rows = fischerRows(s).length;
      const topH = narrow ? H * 0.42 : H * 0.72;
      const chainW = narrow ? full * 0.5 : full * 0.36;
      const hero: Box = narrow ? { x: pad, y: pad, w: full, h: topH } : { x: pad + chainW + gap, y: pad, w: full - chainW - gap, h: topH };
      const chain: Box = narrow ? { x: pad, y: pad + topH + gap, w: chainW, h: H - 2 * pad - topH - gap } : { x: pad, y: pad, w: chainW, h: topH };

      // Ringform
      const head = drawStage(hero, `${s.name[lang()]} · ${s.formula}`, `${KIND_NAME(s)[lang()]}. ${s.source[lang()]}`, s.id === 'glc' ? 'traubenzucker' : s.id === 'fru' ? 'honig' : undefined);
      const fs = narrow ? 14 : 18;
      const y0 = Math.max(head.top, hero.y + (head.pic ? head.pic * 0.72 : 0));
      const free = hero.y + hero.h - 30 - y0;
      const R = Math.min(narrow ? 82 : 128, hero.w * 0.25, (free - fs * 1.4) / 1.95);
      drawRing(haworth(s, a), hero.x + hero.w / 2, y0 + free / 2, R, { fs, markAnomer: true });
      const hw = `${tx('Haworth-Formel', 'Haworth formula')}: ${ringName(s, a, lang())}`;
      text(hw, hero.x + hero.w / 2, hero.y + hero.h - 13, { size: fitSize(hw, narrow ? 13 : 14.5, 750, hero.w - 2 * inner), weight: 750, align: 'center', color: t.series[1] });

      // Offene Kette
      drawCard(g, chain, t);
      const cap = narrow ? tx('Offene Kette', 'Open chain') : tx('Fischer-Projektion (offene Kette)', 'Fischer projection (open chain)');
      text(cap, chain.x + chain.w / 2, chain.y + (narrow ? 22 : 29), { size: fitSize(cap, 14, 750, chain.w - 16), weight: 750, align: 'center' });
      const fTop = chain.y + (narrow ? 46 : 62);
      const rh = Math.min(narrow ? 38 : 50, (chain.y + chain.h - 22 - fTop) / (rows - 1));
      const ffs = narrow ? 13.5 : 17;
      drawFischer(s, chain.x + chain.w / 2 + ffs * 0.9, fTop + Math.max(0, (chain.y + chain.h - 22 - fTop - rh * (rows - 1)) / 2), rh, ffs);

      // Ringschluss: Pfeil auf der Fuge zwischen beiden Karten
      const ring = tx('Ringschluss', 'ring closure');
      const bw = 104;
      const bx = narrow ? chain.x + chain.w / 2 : chain.x + chain.w + gap / 2;
      const by = narrow ? chain.y - gap / 2 : chain.y + chain.h * 0.5;
      g.save();
      g.fillStyle = mixColor(t.bg, t.series[4]!, t.dark ? 0.35 : 0.14);
      g.strokeStyle = withAlpha(t.series[4]!, 0.5);
      roundRect(g, bx - bw / 2, by - (narrow ? 11 : 19), bw, narrow ? 22 : 38, narrow ? 11 : 14);
      g.fill();
      g.stroke();
      g.restore();
      if (narrow) text(`↑ ${ring}`, bx, by + 1, { size: 12, weight: 700, align: 'center', base: 'middle' });
      else {
        text(ring, bx, by - 8, { size: 12, weight: 700, align: 'center', base: 'middle' });
        arrow(bx - 26, by + 8, bx + 26, by + 8, t.series[4]!, true);
      }

      // Erklärung
      const note: Box = narrow ? { x: chain.x + chain.w + gap, y: chain.y, w: full - chain.w - gap, h: chain.h } : { x: pad, y: pad + topH + gap, w: full, h: H - 2 * pad - topH - gap };
      drawCard(g, note, t, t.series[0]!);
      const circle = tx(`Kreis: anomeres C-Atom (${a === 'alpha' ? 'α: OH unten' : 'β: OH oben'}).`, `Circle: anomeric carbon (${a === 'alpha' ? 'α: OH down' : 'β: OH up'}).`);
      const nfs = narrow ? 12.5 : 13.5;
      const x = note.x + (narrow ? 12 : inner);
      const w = note.w - 2 * (narrow ? 12 : inner);
      const y = para(circle, x, note.y + 23, w, nfs, { weight: 750, color: ohCol() }) + (narrow ? 5 : 2);
      const centers = tx(`${stereoCenters(s)} Stereozentren in der Kette. H-Atome am Ring sind weggelassen.`, `${stereoCenters(s)} stereocentres in the chain. H atoms on the ring are omitted.`);
      const both = `${ringText(s, a)} ${centers}`;
      para(y + paraHeight(both, w, nfs) - nfs <= note.y + note.h - 6 ? both : ringText(s, a), x, y, w, nfs);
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
      const plot: Box = { x: 8, y: 8, w: narrow ? W - 16 : W * 0.6 - 8, h: narrow ? H * 0.27 + 92 : H - 16 };
      const side: Box = narrow ? { x: 8, y: plot.y + plot.h + 8, w: W - 16, h: H - plot.h - 24 } : { x: W * 0.6 + 10, y: 8, w: W * 0.4 - 18, h: H - 16 };
      drawModelStage(g, plot, t, t.series[0]!);
      drawCard(g, side, t);
      text(head, pad + (narrow ? 4 : 0), pad + 16, { size: fitSize(head, narrow ? 15.5 : 18, 800, plot.w - 24), weight: 800, color: t.series[0] });
      // Diagramm
      const gx = pad + 38;
      const gy = pad + 52;
      const gw = narrow ? W - gx - pad - 6 : plot.x + plot.w - gx - 18;
      const gh = narrow ? H * 0.27 - 8 : H - gy - 56;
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
        text(`${r}°`, gx - 6, Y(r), { size: 12, weight: 500, align: 'right', base: 'middle', color: t.muted });
      }
      g.restore();
      for (let m = 0; m <= T_MAX; m += 60) text(String(m), X(m), gy + gh + 14, { size: 12, weight: 500, align: 'center', color: t.muted });
      text(tx('Zeit in min', 'time in min'), gx + gw, gy + gh + 31, { size: 12, weight: 700, align: 'right', color: t.muted });
      text(tx('spezifische Drehung', 'specific rotation'), gx - 30, gy - 11, { size: 12, weight: 700, color: t.muted });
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
      const bx = side.x + 14;
      const by = side.y + (narrow ? 24 : 34);
      const bw = side.w - 28;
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
      // Gesichtsfeld: hell in der Mitte
      const field = g.createRadialGradient(dx, dy - dialR * 0.2, 0, dx, dy, dialR);
      field.addColorStop(0, withAlpha(t.series[4]!, t.dark ? 0.1 : 0.04));
      field.addColorStop(1, withAlpha(t.series[4]!, t.dark ? 0.4 : 0.24));
      g.fillStyle = field;
      g.fill();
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
      const besideW = bx + bw - (dx + dialR + 14);
      const below = !narrow && besideW < 180;
      const px = below ? bx : dx + dialR + 14;
      const py = para(polText, px, below ? dy + dialR + 22 : dy - dialR + 12, below ? bw : besideW, narrow ? 12 : 12.5);
      const note = tx(
        `Der Ring öffnet sich kurz zur Kette (unter 0,01 %) und schließt sich wieder – mal als α, mal als β. Halbwertszeit im Modell etwa ${num(halfLife(), 0)} min; Gleichgewicht ${num(BETA_EQ * 100, 0)} % β, weil dort alle großen Gruppen äquatorial stehen.`,
        `The ring briefly opens to the chain (below 0.01 %) and closes again – sometimes as α, sometimes as β. Half-life in the model about ${num(halfLife(), 0)} min; equilibrium ${num(BETA_EQ * 100, 0)} % β because there all large groups are equatorial.`,
      );
      const ny = Math.max(dy + dialR + 20, py + 6);
      // Hinweis nur, wenn er ganz in die Fläche passt (sonst endete er mitten im Satz)
      const nx = bx;
      const nw = bw;
      const nfs = narrow ? 12 : 12.5;
      if (ny + paraHeight(note, nw, nfs) - nfs * 0.38 <= side.y + side.h - 8) para(note, nx, ny, nw, nfs, { color: t.muted });
    }

    /* -------------------------------------------------------------- */
    /* Disaccharide                                                   */
    /* -------------------------------------------------------------- */

    function drawDi(W: number, H: number): void {
      const t = th();
      const { narrow, pad, gap: cardGap, inner } = frame(W);
      const full = W - 2 * pad;
      const d = diById(p.dz);
      const hy = !!p.hy;
      const u1 = sugarById(d.units[0]);
      const u2 = sugarById(d.units[1]);
      const hero: Box = { x: pad, y: pad, w: full, h: narrow ? H * 0.52 : H * 0.66 };
      const head = drawStage(
        hero,
        d.name[lang()],
        `${u1.name[lang()].replace('D-', '')} + ${u2.name[lang()].replace('D-', '')} · ${d.bond}-${tx('glycosidisch', 'glycosidic')}. ${d.source[lang()]}`,
        { sac: 'zucker', mal: 'malz', lac: 'milch', cel: 'watte' }[d.id],
      );
      const isSac = d.id === 'sac';
      const fs = narrow ? 12.5 : 17;
      const nameY = Math.max(head.top + (narrow ? 14 : 10), head.pic ? hero.y + head.pic + (narrow ? 26 : 8) : 0);
      const gap = hy ? (narrow ? 3.3 : 3.6) : narrow ? 2.65 : 2.9;
      const space = hero.y + hero.h - 12 - nameY - fs * 2;
      const R = Math.min(narrow ? 60 : 108, (hero.w - 30) / (gap + (isSac ? 3.2 : 2.5)), space / 2.15);
      const cy = nameY + fs * 1.6 + R * 0.92 + Math.max(0, (space - R * 2.15) / 2);
      const x1 = W / 2 - (gap * R) / 2;
      const x2 = W / 2 + (gap * R) / 2;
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
        const beta = d.first === 'beta';
        const oy = beta ? s1.y : Math.max(s1.down, s2.down) + R * 0.12;
        g.save();
        g.strokeStyle = t.series[1]!;
        g.lineWidth = 2.6;
        g.lineJoin = 'round';
        g.beginPath();
        g.moveTo(s1.x, s1.y);
        if (beta) {
          // β: vom C1 nach oben, über das O und von unten an das C4
          const k = R * 0.42;
          g.lineTo(s1.x, s1.y - k);
          g.lineTo(ox - fs * 0.3, oy - fs * 0.65);
          g.moveTo(ox + fs * 0.3, oy + fs * 0.65);
          g.lineTo(s2.x, s2.y + k);
        } else {
          g.lineTo(ox - fs * 0.6, oy);
          g.moveTo(ox + fs * 0.6, oy);
        }
        g.lineTo(s2.x, s2.y);
        g.stroke();
        g.restore();
        text('O', ox, oy, { size: fs + 2, weight: 800, align: 'center', base: 'middle', color: t.series[1] });
        text(`${d.bond}`, ox, beta ? s1.down + fs + 4 : oy + fs + 6, { size: fs - 1, weight: 800, align: 'center', base: 'middle', color: t.series[1] });
      } else {
        text('+ H₂O', W / 2, cy, { size: fs + 2, weight: 800, align: 'center', base: 'middle', color: t.series[2] });
      }
      text(ringName(u1, d.first, lang()), x1, nameY, { size: fitSize(ringName(u1, d.first, lang()), fs - 1, 700, W / 2 - pad), weight: 700, align: 'center', color: t.muted });
      const n2 = isSac ? ringName(u2, 'beta', lang()) : u2.name[lang()];
      text(n2, x2, nameY, { size: fitSize(n2, fs - 1, 700, W / 2 - pad), weight: 700, align: 'center', color: t.muted });
      const fz = 13.5;
      const red = hy
        ? tx(`Hydrolyse: Wasser spaltet die glycosidische Bindung. Es entstehen ${u1.name[lang()]} und ${u2.name[lang()]} – beide wirken reduzierend.`, `Hydrolysis: water splits the glycosidic bond. ${u1.name[lang()]} and ${u2.name[lang()]} are formed – both are reducing.`)
        : d.reducing
          ? tx(`Reduzierend: Das anomere C-Atom der zweiten Einheit (Kreis) ist frei. Der Ring kann sich öffnen, es entsteht eine Aldehydgruppe – Fehling und Tollens positiv.`, `Reducing: the anomeric carbon of the second unit (circle) is free. The ring can open and an aldehyde group forms – Fehling and Tollens positive.`)
          : tx('Nicht reduzierend: Beide anomeren C-Atome (C1 der Glucose, C2 der Fructose) stecken in der Bindung. Kein Ring kann sich öffnen – Fehling negativ.', 'Non-reducing: both anomeric carbons (C1 of glucose, C2 of fructose) are part of the bond. No ring can open – Fehling negative.');
      const top = hero.y + hero.h + cardGap;
      const c1: Box = { x: pad, y: top, w: narrow ? full : full * 0.6, h: narrow ? (H - pad - top - cardGap) * 0.62 : H - pad - top };
      const c2: Box = narrow ? { x: pad, y: c1.y + c1.h + cardGap, w: full, h: H - pad - c1.y - c1.h - cardGap } : { x: c1.x + c1.w + cardGap, y: top, w: full - c1.w - cardGap, h: c1.h };
      const col = hy ? t.series[2]! : d.reducing ? t.series[1]! : t.series[3]!;
      drawCard(g, c1, t, col);
      drawCard(g, c2, t);
      const cutAt = red.indexOf(':');
      text(red.slice(0, cutAt), c1.x + inner, c1.y + 27, { size: 16, weight: 800, color: col });
      para(cap(red.slice(cutAt + 2)), c1.x + inner, c1.y + 49, c1.w - 2 * inner, fz);
      text(tx('Kondensation', 'Condensation'), c2.x + inner, c2.y + 27, { size: 15, weight: 750 });
      const eq = '2 C₆H₁₂O₆ → C₁₂H₂₂O₁₁ + H₂O';
      text(eq, c2.x + inner, c2.y + 50, { size: fitSize(eq, 14, 700, c2.w - 2 * inner), weight: 700 });
      const mass = tx(`M = 2 · 180,16 − 18,02 = ${num(oligoMass(2), 2)} g/mol`, `M = 2 · 180.16 − 18.02 = ${num(oligoMass(2), 2)} g/mol`);
      text(mass, c2.x + inner, c2.y + 72, { size: fitSize(mass, 13, 500, c2.w - 2 * inner), weight: 500, color: t.muted });
    }

    /* -------------------------------------------------------------- */
    /* Polysaccharide                                                 */
    /* -------------------------------------------------------------- */

    function bead(x: number, y: number, r: number, col: string, alpha = 1, tick: -1 | 0 | 1 = 0): void {
      const g = surface.g;
      g.save();
      g.globalAlpha = alpha;
      // Plastischer Baustein: Licht von oben links
      const shade = g.createLinearGradient(x - r * 0.6, y - r, x + r * 0.5, y + r);
      shade.addColorStop(0, mixColor(col, '#ffffff', 0.68));
      shade.addColorStop(0.55, mixColor(col, '#ffffff', 0.25));
      shade.addColorStop(1, mixColor(col, '#000000', 0.15));
      g.fillStyle = shade;
      g.strokeStyle = mixColor(col, '#000000', 0.25);
      g.lineWidth = 1.2;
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
      const { narrow, pad, gap, inner } = frame(W);
      const full = W - 2 * pad;
      const id = (POLYS.includes(p.pz as PolyId) ? p.pz : 'amylose') as PolyId;
      const info = POLY_INFO[id];
      const hero: Box = { x: pad, y: pad, w: narrow ? full : full * 0.62, h: narrow ? H * 0.46 : H - 2 * pad };
      const head = drawStage(hero, info.name[lang()], info.bond[lang()]);
      const ax = hero.x + inner - 4;
      const aw = hero.w - 2 * inner + 8;
      const ay = head.top + 4;
      const ah = hero.y + hero.h - ay - 26;
      const col = t.series[1]!;
      const r = id === 'amylose' ? (narrow ? 12 : 19) : narrow ? 10 : 15;
      if (id === 'amylose') {
        const n = Math.floor((aw - 2 * r) / (r * 1.1));
        const cy = ay + ah / 2;
        const A = Math.min(ah * 0.34, r * 4.4);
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
        const iodine = atomColor(atomColorsFor(t), 'I');
        for (let x = ax + r * 3; x < ax + aw - r * 3; x += r * 1.5) {
          drawSphere(g, x, cy, r * 0.42, iodine, { dark: t.dark });
        }
        for (const q of pos) if (q.front) bead(q.x, q.y, r, col);
        text(tx('Iod (I₅⁻) in der Helix', 'iodine (I₅⁻) in the helix'), ax + 4, hero.y + hero.h - 12, { size: 12.5, weight: 700, color: t.text });
      } else if (id === 'cellulose') {
        const rows = narrow ? 3 : 4;
        const n = Math.floor(aw / (r * 2.3));
        const dy = Math.min(ah / (rows + 0.5), r * 4.6);
        const y0 = ay + (ah - dy * (rows - 1)) / 2;
        for (let k = 0; k < rows; k++) {
          const y = y0 + dy * k;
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
        const dash = tx('gestrichelt: Wasserstoffbrücken zwischen den Ketten', 'dashed: hydrogen bonds between chains');
        text(dash, ax + 4, hero.y + hero.h - 12, { size: fitSize(dash, 12.5, 700, hero.w - 2 * inner), weight: 700, color: t.series[4] });
      } else {
        // Baum mit Ketten in Reihen: Äste gehen schräg ab und laufen dann waagerecht weiter
        const dense = id === 'glykogen';
        const every = dense ? 3 : 5;
        const longest = dense ? 7 : 11;
        const rb = dense ? r * 0.86 : r;
        const step = rb * 2.05;
        const rowH = rb * 2.6;
        const maxRow = Math.min(dense ? 4 : 2, Math.floor((ah / 2 - rb) / rowH));
        const x0 = ax + rb;
        const cols = Math.floor((aw - 2 * rb) / step);
        const cy = ay + ah / 2;
        const X = (c: number) => x0 + c * step;
        const Y = (k: number) => cy + k * rowH;
        const used = new Map<number, number>();
        const links: [number, number, number, number][] = [];
        const units: [number, number][] = [];
        const dots: [number, number][] = [];
        const grow = (row: number, from: number, len: number): void => {
          const end = Math.min(cols, from + len - 1);
          used.set(row, end + 1);
          for (let c = from; c <= end; c++) {
            units.push([c, row]);
            if (c > from) links.push([c - 1, row, c, row]);
          }
          for (let c = from + 1; c <= end - 1; c += every) {
            const dir = row === 0 ? (((c - from - 1) / every) % 2 ? 1 : -1) : Math.sign(row);
            const next = row + dir;
            if (Math.abs(next) > maxRow || (used.get(next) ?? -1) > c + 1 || cols - c < 3) continue;
            links.push([c, row, c + 1, next]);
            dots.push([c, row]);
            grow(next, c + 1, longest - Math.abs(next));
          }
        };
        grow(0, 0, cols + 1);
        g.save();
        g.strokeStyle = col;
        g.lineWidth = 2;
        g.beginPath();
        for (const [c1, r1, c2, r2] of links) {
          g.moveTo(X(c1), Y(r1));
          g.lineTo(X(c2), Y(r2));
        }
        g.stroke();
        g.restore();
        for (const [c, k] of units) bead(X(c), Y(k), rb * 0.94, col);
        g.save();
        g.fillStyle = t.series[4]!;
        for (const [c, k] of dots) {
          g.beginPath();
          g.arc(X(c), Y(k), rb * 0.42, 0, Math.PI * 2);
          g.fill();
        }
        g.restore();
        text(tx('Punkt: Verzweigung α-1,6 (vereinfacht)', 'Dot: branch point α-1,6 (simplified)'), ax + 4, hero.y + hero.h - 12, { size: 12.5, weight: 700, color: t.series[4] });
      }
      // Steckbrief
      const card: Box = narrow ? { x: pad, y: hero.y + hero.h + gap, w: full, h: H - pad - hero.y - hero.h - gap } : { x: hero.x + hero.w + gap, y: pad, w: full - hero.w - gap, h: hero.h };
      drawCard(g, card, t, t.series[0]!);
      const picH = narrow ? 0 : 150;
      const ix = card.x + inner;
      let y = card.y + 28;
      const iw = card.w - 2 * inner - (narrow ? 96 : 0);
      const fz = narrow ? 13 : 13.5;
      const rowsTxt: [string, string][] = [
        [tx('Gestalt', 'Shape'), info.shape[lang()]],
        [tx('Iodprobe', 'Iodine test'), info.iodine[lang()]],
        [tx('Aufgabe', 'Role'), info.role[lang()]],
      ];
      for (const [k, v] of rowsTxt) {
        text(k, ix, y, { size: fz, weight: 800, color: t.series[0] });
        y = para(v, ix, y + fz * 1.35, iw, fz) + 6;
      }
      // Iodprobe im Glas, daneben woher der Stoff kommt
      const key = id === 'cellulose' ? 'watte' : id === 'amylose' || id === 'amylopektin' ? 'kartoffel' : '';
      const pimg = key ? image(key) : null;
      const zone: Box = narrow ? { x: card.x + card.w - inner - 84, y: card.y + 14, w: 84, h: card.h - 28 } : { x: ix, y: Math.max(y, card.y + card.h - picH - 12), w: iw, h: 0 };
      if (!narrow) zone.h = card.y + card.h - 12 - zone.y;
      const tube = narrow ? { x: zone.x + zone.w / 2, bottom: zone.y + zone.h * (pimg ? 0.52 : 0.8), h: Math.min(130, zone.h * 0.5) } : { x: zone.x + (pimg ? zone.w * 0.2 : zone.w * 0.5), bottom: zone.y + zone.h - 22, h: zone.h - 26 };
      if (tube.h > 50) {
        drawTestTube(g, { x: tube.x, y: tube.bottom, h: tube.h, w: Math.min(26, tube.h * 0.2), theme: t, level: 0.55, liquid: substanceColor(info.iodineColor, t) });
        text(tx('mit Iod', 'with iodine'), tube.x, tube.bottom + 17, { size: 12, weight: 600, align: 'center', color: t.muted });
      }
      if (pimg) drawImageFit(g, pimg, narrow ? { x: zone.x, y: tube.bottom + 26, w: zone.w, h: zone.y + zone.h - tube.bottom - 26 } : { x: zone.x + zone.w * 0.38, y: zone.y, w: zone.w * 0.62, h: zone.h - 4 });
    }

    /* -------------------------------------------------------------- */
    /* Nachweise                                                      */
    /* -------------------------------------------------------------- */

    function drawTests(W: number, H: number): void {
      const t = th();
      const g = surface.g;
      const { narrow, pad, gap, inner } = frame(W);
      const full = W - 2 * pad;
      const test = (p.tst in TESTS ? p.tst : 'fehling') as Test;
      const info = TESTS[test];
      const hy = !!p.hy;
      const top: Box = { x: pad, y: pad, w: full, h: narrow ? H * 0.66 : H * 0.68 };
      drawCard(g, top, t);
      const scene: Box = narrow ? { x: top.x + 1, y: top.y + 1, w: top.w - 2, h: top.h * 0.47 } : { x: top.x + 1, y: top.y + 1, w: top.w * 0.58, h: top.h - 2 };
      const color = (s: (typeof SAMPLES)[number]): string => {
        const tint = testResult(test, s, hy) ? info.pos : info.neg;
        return tint ? substanceColor(tint, t) : mixColor(liquidColor(t), '#ffffff', t.dark ? 0.25 : 0.6);
      };
      g.save();
      roundRect(g, top.x + 1, top.y + 1, top.w - 2, top.h - 2, 12);
      g.clip();
      g.beginPath();
      g.rect(scene.x, scene.y, scene.w, scene.h);
      g.clip();
      drawLabBench(g, { ...scene, top: scene.y + scene.h * 0.7, theme: t, image: image('bench') });
      const bottom = scene.y + scene.h * 0.95;
      const rackW = fitTubeRack(5, scene.w * 0.94, bottom - scene.y - 8);
      drawTubeRack(g, {
        x: scene.x + (scene.w - rackW) / 2,
        bottom,
        w: rackW,
        holes: 5,
        theme: t,
        image: image('rack'),
        tube: (i, s) => drawTestTube(g, { x: s.x, y: s.bottom, h: Math.min(s.h, s.bottom - scene.y - 6), w: s.w, theme: t, level: 0.55, liquid: color(SAMPLES[i]!) }),
      });
      g.restore();
      // Ergebnisse in der Reihenfolge der Gläser
      const lx = narrow ? top.x + inner : scene.x + scene.w + 18;
      const lw = top.x + top.w - inner - lx;
      let y = narrow ? scene.y + scene.h + 25 : top.y + 32;
      const nm = info.name[lang()];
      text(nm, lx, y, { size: fitSize(nm, 18, 800, lw), weight: 800, color: t.series[0] });
      y = para(`${info.reagent[lang()]}${hy ? tx(' · Proben vorher hydrolysiert', ' · samples hydrolysed first') : ''}`, lx, y + 20, lw, 13, { weight: 600, color: t.muted }) + (narrow ? 2 : 10);
      const step = Math.min(38, (top.y + top.h - 8 - y) / SAMPLES.length);
      SAMPLES.forEach((s, i) => {
        const cy = y + step * i + step * 0.3;
        const pos = testResult(test, s, hy);
        g.save();
        g.fillStyle = color(s);
        g.strokeStyle = t.axis;
        g.beginPath();
        g.arc(lx + 7, cy, 6.5, 0, Math.PI * 2);
        g.fill();
        g.stroke();
        g.restore();
        text(SAMPLE_NAME[s][lang()], lx + 22, cy, { size: 14, weight: 650, base: 'middle' });
        const res = pos ? info.positive[lang()] : tx('negativ', 'negative');
        text(res, lx + lw, cy, { size: fitSize(res, 13.5, 750, lw * 0.5), weight: 750, align: 'right', base: 'middle', color: pos ? t.series[1] : t.muted });
      });
      const card: Box = { x: pad, y: top.y + top.h + gap, w: full, h: H - pad - top.y - top.h - gap };
      drawCard(g, card, t, t.series[0]!);
      const fs = narrow ? 13 : 14;
      y = para(`${tx('Weist nach', 'Detects')}: ${info.detects[lang()]}`, card.x + inner, card.y + 26, card.w - 2 * inner, fs + 0.5, { weight: 700, color: t.series[0] }) + 4;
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
      para(note, card.x + inner, y, card.w - 2 * inner, fs);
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
        figure: task.show
          ? (r) => {
              const s = sugarById(task.show!.sugar);
              const cx = r.x + r.w / 2;
              if (task.show!.form === 'chain') {
                const n = fischerRows(s).length - 1;
                const row = Math.min(42, (r.h - 24) / n);
                drawFischer(s, cx, r.y + (r.h - row * n) / 2, row, row < 30 ? 12 : 15);
              } else drawRing(haworth(s, task.show!.form as Anomer), cx, r.y + r.h / 2, Math.min(115, r.w * 0.36, r.h * 0.44), { fs: r.h < 160 ? 12 : 16, markAnomer: true });
            }
          : null,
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
        if (mode() !== 'ueben') sheet.leave();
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
