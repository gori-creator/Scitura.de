import { defineSimulation, drawCard, drawImageFit, roundRect, Surface, TaskSheet, withAlpha, wrapLines } from '../../../sim-core';
import { buildMolecule, drawModelStage, drawMolecule, drawValueRows, fitMolecule, ModelView, readAtomColors, type AtomColors, type ChemTheme, type Molecule, type MoleculeStyle } from '../../../sim-core/chem';
import { checkTask, family, hCounts, relation, RELATION_NAME, RELATION_TEXT, setById, SETS, skeletalAtoms, taskFor, type Isomer, type IsoTask, type Relation } from './model';

const L = (de: string, en: string) => ({ de, en });

type Mode = 'vergleich' | 'alle' | 'ueben';
type Sty = 'voll' | 'skelett' | 'kugel';
const STY_STYLE: Record<Sty, MoleculeStyle> = { voll: 'lewis', skelett: 'skeletal', kugel: 'ballstick' };
const STY_OPTIONS = [
  { value: 'voll', label: L('Strukturformel', 'Structural formula') },
  { value: 'skelett', label: L('Skelettformel', 'Skeletal formula') },
  { value: 'kugel', label: L('Kugel-Stab-Modell', 'Ball-and-stick model') },
];

/**
 * Isomerie: zwei Isomere gleicher Summenformel vergleichen und die Art der
 * Isomerie im Stammbaum einordnen; alle Isomere einer Formel; Aufgaben.
 */
export default defineSimulation({
  id: 'isomerie',
  layout: { aspect: 1.38, aspectNarrow: 0.54 },
  // Foto (Runde 20): Gasfeuerzeug beim Isomerenpaar Butan / Isobutan (gleiches Foto wie in `alkane`)
  images: {
    feuerzeug: 'feuerzeug.webp',
  },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'vergleich', label: L('Zwei Isomere vergleichen', 'Compare two isomers') },
        { value: 'alle', label: L('Alle Isomere einer Formel', 'All isomers of a formula') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'vergleich',
    },
    {
      key: 'set',
      type: 'choice',
      label: L('Summenformel', 'Molecular formula'),
      options: SETS.map((s) => ({ value: s.id, label: L(`${s.formula} – ${s.name.de}`, `${s.formula} – ${s.name.en}`) })),
      default: 'c3h8o',
      visibleIf: (v) => v.mode !== 'ueben',
    },
    { key: 'a', type: 'number', label: L('Linker Stoff', 'Left substance'), min: 1, max: 4, step: 1, default: 1, visibleIf: (v) => v.mode === 'vergleich' },
    { key: 'b', type: 'number', label: L('Rechter Stoff', 'Right substance'), min: 1, max: 4, step: 1, default: 2, visibleIf: (v) => v.mode === 'vergleich' },
    { key: 'sty', type: 'choice', label: L('Darstellung', 'Representation'), options: STY_OPTIONS, default: 'voll', visibleIf: (v) => v.mode !== 'ueben' },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 12, placeholder: L('eine Zahl', 'a number'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  actions: [
    { id: 'nextB', label: L('Anderes Isomer', 'Other isomer'), primary: true, visibleIf: (v) => v.mode === 'vergleich' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'next', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'vergleich'
      ? L('Gleiche Summenformel, andere Struktur: Prüfe nacheinander funktionelle Gruppe, Kohlenstoffgerüst, Stellung und räumliche Anordnung.', 'Same molecular formula, different structure: check the functional group, carbon skeleton, position and arrangement in space one after another.')
      : v.mode === 'alle'
        ? L('Alle Stoffe haben dieselbe Summenformel, aber verschiedene Eigenschaften.', 'All substances have the same molecular formula but different properties.')
        : L('Bei Auswahlaufgaben gibst du die Nummer der richtigen Antwort ein.', 'For choice tasks, enter the number of the right answer.'),
  readouts: [{ key: 'rel', label: L('Art der Isomerie', 'Type of isomerism') }],
  presets: [
    { id: 'stellung', label: L('Propan-1-ol und Propan-2-ol', 'Propan-1-ol and propan-2-ol'), values: { mode: 'vergleich', set: 'c3h8o', a: 1, b: 2, sty: 'voll' } },
    { id: 'funktion', label: L('Ethanol und Dimethylether', 'Ethanol and dimethyl ether'), values: { mode: 'vergleich', set: 'c2h6o', a: 1, b: 2, sty: 'voll' } },
    { id: 'kette', label: L('Butan und Isobutan', 'Butane and isobutane'), values: { mode: 'vergleich', set: 'c4h10', a: 1, b: 2, sty: 'kugel' } },
    { id: 'cistrans', label: L('cis- und trans-But-2-en', 'cis- and trans-but-2-ene'), values: { mode: 'vergleich', set: 'c4h8', a: 2, b: 3, sty: 'voll' } },
    { id: 'dce', label: L('Dichlorethene', 'Dichloroethenes'), values: { mode: 'alle', set: 'c2h2cl2', sty: 'voll' } },
    { id: 'quiz', label: L('Üben', 'Practice'), values: { mode: 'ueben', qn: 1, qa: '' } },
  ],
  strings: {
    de: {
      canvas: 'Isomerie',
      canvasCompare: 'Zwei Isomere mit Namen und Siedetemperatur, Art der Isomerie und Stammbaum der Isomerie-Arten',
      canvasAll: 'Alle Isomere einer Summenformel mit Namen, Stoffklasse und Siedetemperatur',
      canvasQuiz: 'Übungsaufgabe zur Isomerie',
    },
    en: {
      canvas: 'Isomerism',
      canvasCompare: 'Two isomers with names and boiling points, type of isomerism and tree of the types of isomerism',
      canvasAll: 'All isomers of a molecular formula with names, class and boiling points',
      canvasQuiz: 'Practice task on isomerism',
    },
  },

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas'));
    const sheet = new TaskSheet(ctx, surface, (i) => ctx.set({ qa: String(i + 1) }));
    surface.autoZoom(720, 460);
    const view = new ModelView(surface);
    const p = ctx.params;
    const tx = (de: string, en: string) => (ctx.lang === 'de' ? de : en);
    const th = (): ChemTheme => ctx.theme;
    const mode = () => p.mode as Mode;
    const lang = () => ctx.lang;
    let colors: AtomColors = readAtomColors();

    let task: IsoTask = taskFor(1);
    let verdict: boolean | null = null;
    let tries = 0;
    let badInput = false;
    let score = { right: 0, all: 0 };

    const fmt = (x: number, d: number) => ctx.fmt.fixed(x, d);
    const set = () => setById(p.set);
    const idx = (v: number) => Math.max(1, Math.min(set().list.length, Math.round(v)));
    const nameOf = (x: Isomer) => x.name[lang()] + (x.trivial ? ` (${x.trivial[lang()]})` : '');

    /* -------------------------------------------------------------- */
    /* Zeichenhilfen                                                  */
    /* -------------------------------------------------------------- */

    interface Box {
      x: number;
      y: number;
      w: number;
      h: number;
    }

    const frame = (W: number) => {
      const narrow = W < 600;
      return { narrow, pad: narrow ? 8 : 12, gap: narrow ? 8 : 12, inner: narrow ? 14 : 18 };
    };

    /** Absatz mit Umbruch; gibt die Grundlinie der nächsten Zeile zurück */
    function para(t: string, x: number, y: number, maxW: number, fs: number, o: { color?: string; weight?: number } = {}): number {
      const g = surface.g;
      g.save();
      g.font = `${o.weight ?? 500} ${fs}px ${th().font}`;
      const lines = wrapLines(t, maxW, (v) => g.measureText(v).width);
      g.restore();
      for (const l of lines) {
        text(l, x, y, { size: fs, weight: o.weight ?? 500, color: o.color });
        y += fs * 1.42;
      }
      return y;
    }

    function text(t: string, x: number, y: number, o: { color?: string; size?: number; weight?: number; align?: CanvasTextAlign; base?: CanvasTextBaseline } = {}): void {
      const g = surface.g;
      g.save();
      g.font = `${o.weight ?? 600} ${Math.max(11, o.size ?? 12)}px ${th().font}`;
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
      return w > maxW ? Math.max(11, Math.floor((size * maxW) / w)) : size;
    }

    function toMolecule(m0: Isomer, sty: Sty): Molecule {
      const h = hCounts(m0);
      // Skelettformel: Zickzack-Lage (Knicke = C-Atome), sonst Gitter mit H-Atomen
      const m: Isomer = sty === 'skelett' ? { ...m0, atoms: skeletalAtoms(m0), grid: false } : m0;
      return buildMolecule({
        id: m.id,
        name: m.name,
        formula: '',
        atoms: m.atoms.map(([el, x, y, fixed], i) => {
          if (fixed) return [el, x, y, { hAngles: fixed }] as [string, number, number, { hAngles: number[] }];
          if (!m.grid) return [el, x, y] as [string, number, number];
          // Gitter: H-Atome rechtwinklig in die freien Richtungen; am O weg vom Nachbarn
          const nb = m.bonds.filter((b) => b[0] === i || b[1] === i).map((b) => (b[0] === i ? b[1] : b[0]));
          const taken = nb.map((j) => Math.round((Math.atan2(m.atoms[j]![2] - y, m.atoms[j]![1] - x) * 180) / Math.PI));
          const away = taken.length === 1 ? ((taken[0]! + 360) % 360) - 180 : 0;
          const order = el === 'O' ? [away, -90, 90, 0, 180] : [-90, 90, 180, 0];
          const free = order.filter((d, k) => order.indexOf(d) === k && !taken.some((t) => Math.abs(((t - d + 540) % 360) - 180) < 30));
          return [el, x, y, { hAngles: free.slice(0, h[i]) }] as [string, number, number, { hAngles: number[] }];
        }),
        bonds: m.bonds.map(([a, b, o]) => [a, b, o ?? 1] as [number, number, 1 | 2]),
      });
    }

    function drawIso(m: Isomer, sty: Sty, box: { x: number; y: number; w: number; h: number }, max = 46): void {
      const mol = toMolecule(m, sty);
      const style = STY_STYLE[sty];
      const bond = fitMolecule(mol, style, box.w, box.h, max);
      drawMolecule(surface.g, mol, { style, cx: box.x + box.w / 2, cy: box.y + box.h / 2, bond, colors, theme: th(), colorLabels: true });
    }

    /** Atome, an denen man den Unterschied erkennt: O und Cl, Doppelbindung, Verzweigung, Lage an der Doppelbindung */
    function marked(m: Isomer, rel: Relation | null): number[] {
      const list: number[] = [];
      const dbl = m.bonds.find((b) => b[2] === 2);
      const inDbl = (i: number) => !!dbl && (dbl[0] === i || dbl[1] === i);
      m.atoms.forEach(([el], i) => {
        if (rel === 'cistrans') {
          if (!inDbl(i)) list.push(i);
        } else if (el !== 'C') list.push(i);
        else if (rel === 'kette') {
          if (m.bonds.filter((b) => b[0] === i || b[1] === i).length >= 3) list.push(i);
        } else if (m.fg === 'en' && inDbl(i)) list.push(i);
      });
      return list;
    }

    const modelOptions = (m: Isomer, box: Box, max: number, rel: Relation | null) => {
      const color = th().series[1]!;
      const list = marked(m, rel);
      return { key: m.id, build: () => toMolecule(m, 'voll'), style: 'ballstick' as const, box, max, colors, theme: th(), glow: () => [{ atoms: list, color, strength: 0.8 }] };
    };

    /** Höhe der Kopfzeilen; sehr niedrige Karten zeigen nur den Namen (die Werte stehen dann im Balkenbild) */
    const headH = (r: Box) => (r.w >= 250 ? 70 : r.h < 240 ? 28 : 60);

    /** Große Karte: Name, Stoffklasse, Siedetemperatur, drehbares Modell und darunter die Formel */
    function card(m: Isomer, sty: Sty, r: Box, scale: number, rel: Relation | null): void {
      const t = th();
      const small = r.w < 250;
      drawModelStage(surface.g, r, t, t.series[0]!);
      const x = r.x + (small ? 11 : 16);
      const w = r.w - (small ? 22 : 32);
      const nm = m.name[lang()];
      const bp = `${fmt(m.bp, 1)} °C`;
      const sub = m.trivial ? `${m.trivial[lang()]} · ${m.cls[lang()]}` : m.cls[lang()];
      if (small) {
        text(nm, x, r.y + 22, { size: fitSize(nm, 16, 800, w), weight: 800, color: t.series[0] });
        if (headH(r) > 30) text(sub, x, r.y + 39, { size: fitSize(sub, 12, 600, w), weight: 600, color: t.muted });
        if (headH(r) > 30) text(`${tx('siedet bei', 'boils at')} ${bp}`, x, r.y + 56, { size: 12, weight: 700 });
      } else {
        text(nm, x, r.y + 30, { size: fitSize(nm, 22, 800, w - 92), weight: 800, color: t.series[0] });
        text(sub, x, r.y + 50, { size: 13, weight: 600, color: t.muted });
        text(bp, x + w, r.y + 29, { size: 17, weight: 800, align: 'right' });
        text(tx('Siedetemperatur', 'boiling point'), x + w, r.y + 48, { size: 12, weight: 600, align: 'right', color: t.muted });
      }
      view.draw(surface.g, { ...modelOptions(m, modelBox(r, sty), 78, rel), max: scale });
      if (sty === 'kugel') return;
      const mb = modelBox(r, sty);
      const y = mb.y + mb.h + 4;
      drawIso(m, sty, { x, y, w, h: r.y + r.h - 12 - y }, small ? 30 : 38);
    }

    function modelBox(r: Box, sty: Sty): Box {
      const head = headH(r);
      const free = r.h - head - 10;
      return { x: r.x + 8, y: r.y + head, w: r.w - 16, h: sty === 'kugel' ? free : free * (headH(r) < 30 ? 0.46 : 0.6) };
    }

    /** Mehrere Karten mit gemeinsamem Maßstab; Ziehen dreht alle Modelle zusammen */
    function cards(list: readonly Isomer[], cells: readonly Box[], sty: Sty, rel: Relation | null): void {
      const scale = Math.min(...list.map((m, k) => view.fit(modelOptions(m, modelBox(cells[k]!, sty), 78, rel))));
      const last = cells[cells.length - 1]!;
      view.area = { x: cells[0]!.x, y: cells[0]!.y, w: Math.max(...cells.map((c) => c.x + c.w)) - cells[0]!.x, h: last.y + last.h - cells[0]!.y };
      list.forEach((m, k) => card(m, sty, cells[k]!, scale, rel));
    }

    /* -------------------------------------------------------------- */
    /* Vergleich                                                      */
    /* -------------------------------------------------------------- */

    function drawCompare(W: number, H: number): void {
      const g = surface.g;
      const t = th();
      const { narrow, pad, gap, inner } = frame(W);
      const s = set();
      const A = s.list[idx(p.a) - 1]!;
      const B = s.list[idx(p.b) - 1]!;
      const rel = relation(A, B);
      const cw = (W - 2 * pad - gap) / 2;
      const ch = narrow ? H * 0.44 : H * 0.58;
      const cells = [0, 1].map((k) => ({ x: pad + k * (cw + gap), y: pad, w: cw, h: ch }));
      cards([A, B], cells, p.sty as Sty, rel);
      view.hint(g, lang(), cells[1]!.x + cw - 12, pad + ch - 9, 'right', t);

      // Ergebnis
      const y0 = pad + ch + gap;
      const rest = H - pad - y0;
      const v: Box = { x: pad, y: y0, w: narrow ? W - 2 * pad : (W - 2 * pad - gap) * 0.52, h: narrow ? rest * 0.53 : rest };
      drawCard(g, v, t, t.series[0]!);
      const x = v.x + inner;
      const w = v.w - 2 * inner;
      let y = v.y + (narrow ? 27 : 32);
      const head = RELATION_NAME[rel][lang()];
      text(head, x, y, { size: fitSize(head, narrow ? 18 : 22, 800, w), weight: 800, color: t.series[0] });
      const fam = family(rel);
      const fs = narrow ? 13 : 14;
      if (fam) {
        y += narrow ? 18 : 21;
        text(fam === 'stereo' ? tx('eine Form der Stereoisomerie', 'a form of stereoisomerism') : tx('eine Form der Konstitutionsisomerie', 'a form of constitutional isomerism'), x, y, { size: narrow ? 12 : 13, weight: 600, color: t.muted });
      }
      y = para(RELATION_TEXT[rel][lang()], x, y + fs * 1.6, w, fs);
      if (rel !== 'gleich') {
        const d = Math.abs(A.bp - B.bp);
        para(tx(`Siedetemperaturen: ${fmt(d, 1)} °C Unterschied`, `Boiling points: ${fmt(d, 1)} °C apart`), x, y + 3, w, fs, { weight: 700 });
      }
      const tr: Box = narrow ? { x: pad, y: v.y + v.h + gap, w: W - 2 * pad, h: rest - v.h - gap } : { x: v.x + v.w + gap, y: y0, w: W - 2 * pad - v.w - gap, h: rest };
      drawCard(g, tr, t);
      drawTree({ x: tr.x + 10, y: tr.y + 10, w: tr.w - 20, h: tr.h - 20 }, rel);
    }

    /** Stammbaum der Isomerie-Arten mit hervorgehobenem Zweig */
    function drawTree(r: { x: number; y: number; w: number; h: number }, rel: Relation): void {
      const g = surface.g;
      const t = th();
      const fs = r.w < 380 ? 12 : 13;
      const ph = Math.min(28, r.h * 0.2);
      const fam = family(rel);
      const leaves: { key: Relation | 'spiegel'; label: string; fam: 'konstitution' | 'stereo' }[] = [
        { key: 'kette', label: tx('Kette', 'chain'), fam: 'konstitution' },
        { key: 'stellung', label: tx('Stellung', 'position'), fam: 'konstitution' },
        { key: 'funktion', label: tx('Funktion', 'function'), fam: 'konstitution' },
        { key: 'cistrans', label: 'cis/trans', fam: 'stereo' },
        { key: 'spiegel', label: tx('Spiegelbild', 'mirror'), fam: 'stereo' },
      ];
      g.save();
      g.font = `700 ${fs}px ${t.font}`;
      const widths = leaves.map((lf) => g.measureText(lf.label).width);
      g.restore();
      // Blätter nach Textbreite verteilen, damit alle Schilder nebeneinander passen
      const slack = (r.w - widths.reduce((a, b) => a + b, 0)) / leaves.length;
      const inX = Math.max(4, Math.min(11, slack / 2 - 2));
      let run = r.x;
      const lx = widths.map((w) => {
        const c = run + (w + slack) / 2;
        run += w + slack;
        return c;
      });
      const kx = (lx[0]! + lx[2]!) / 2;
      const sx = (lx[3]! + lx[4]!) / 2;
      const rx = r.x + r.w * 0.5;
      const rows = [r.y + ph / 2, r.y + r.h * 0.42, r.y + r.h * 0.78];
      const line = (x1: number, y1: number, x2: number, y2: number, hl: boolean) => {
        g.strokeStyle = hl ? t.series[0]! : withAlpha(t.muted, 0.45);
        g.lineWidth = hl ? 3.5 : 1.8;
        g.beginPath();
        g.moveTo(x1, y1);
        g.bezierCurveTo(x1, (y1 + y2) / 2, x2, (y1 + y2) / 2, x2, y2);
        g.stroke();
      };
      const pill = (label: string, x: number, y: number, hl: boolean, w: number) => {
        roundRect(g, x - w / 2, y - ph / 2, w, ph, ph / 2);
        g.fillStyle = t.bg;
        g.fill();
        g.fillStyle = hl ? t.series[0]! : withAlpha(t.muted, 0.14);
        g.fill();
        text(label, x, y + 0.5, { size: fs, weight: hl ? 800 : 700, align: 'center', base: 'middle', color: hl ? t.bg : t.text });
      };
      const wide = (label: string) => {
        g.save();
        g.font = `800 ${fs}px ${t.font}`;
        const w = g.measureText(label).width + 26;
        g.restore();
        return w;
      };
      g.save();
      line(rx, rows[0]!, kx, rows[1]!, fam === 'konstitution');
      line(rx, rows[0]!, sx, rows[1]!, fam === 'stereo');
      leaves.forEach((lf, k) => {
        if (lf.key !== rel) line(lf.fam === 'konstitution' ? kx : sx, rows[1]!, lx[k]!, rows[2]!, false);
      });
      leaves.forEach((lf, k) => {
        if (lf.key === rel) line(lf.fam === 'konstitution' ? kx : sx, rows[1]!, lx[k]!, rows[2]!, true);
      });
      const root = tx('Isomerie', 'Isomerism');
      pill(root, rx, rows[0]!, fam !== null, wide(root));
      const kon = tx('Konstitution', 'constitutional');
      pill(kon, kx, rows[1]!, fam === 'konstitution', wide(kon));
      const ste = tx('Stereo', 'stereo');
      pill(ste, sx, rows[1]!, fam === 'stereo', wide(ste));
      leaves.forEach((lf, k) => pill(lf.label, lx[k]!, rows[2]!, lf.key === rel, widths[k]! + 2 * inX));
      g.restore();
      text(tx('→ Chiralität', '→ chirality'), Math.min(lx[4]!, r.x + r.w - 36), Math.min(r.y + r.h - 1, rows[2]! + ph / 2 + 16), { size: 12, weight: 600, align: 'center', color: t.muted });
    }

    /* -------------------------------------------------------------- */
    /* Alle Isomere                                                   */
    /* -------------------------------------------------------------- */

    function drawAll(W: number, H: number): void {
      const g = surface.g;
      const t = th();
      const { narrow, pad, gap, inner } = frame(W);
      const s = set();
      const n = s.list.length;
      const cols = narrow ? 2 : n;
      // Drei Isomere am Handy: Das vierte Feld nimmt den Merksatz auf
      const fourth = narrow && n === 3;
      const rowsN = Math.ceil(n / cols);
      const bottomH = narrow ? (fourth ? 108 : n > 2 ? 180 : 200) : Math.max(150, H * 0.31);
      const ch = (H - 2 * pad - bottomH - gap * rowsN) / rowsN;
      const cw = (W - 2 * pad - gap * (cols - 1)) / cols;
      const cells = s.list.map((_, k) => ({ x: pad + (k % cols) * (cw + gap), y: pad + Math.floor(k / cols) * (ch + gap), w: cw, h: ch }));
      cards(s.list, cells, p.sty as Sty, null);
      const last = cells[n - 1]!;
      if (!narrow || n === 2) view.hint(g, lang(), last.x + cw - 12, last.y + ch - 9, 'right', t);
      const box: Box = { x: pad, y: H - pad - bottomH, w: W - 2 * pad, h: bottomH };
      drawCard(g, box, t, t.series[0]!);
      const notes: Record<string, string> = {
        c4h10: tx('Das verzweigte Isobutan siedet tiefer: Seine Moleküle sind kompakter und ziehen sich schwächer an.', 'Branched isobutane boils lower: its molecules are more compact and attract each other less.'),
        c2h6o: tx('Gleiche Formel, über 100 °C Unterschied: Nur Ethanol bildet Wasserstoffbrücken.', 'Same formula, more than 100 °C difference: only ethanol forms hydrogen bonds.'),
        c3h8o: tx('Zwei Alkohole und ein Ether. Die Alkohole sieden viel höher als der Ether.', 'Two alcohols and one ether. The alcohols boil much higher than the ether.'),
        c3h6o: tx('Aldehyd und Keton: Beide haben eine C=O-Gruppe, aber an verschiedener Stelle mit verschiedenen Eigenschaften (Fehling-Probe).', 'Aldehyde and ketone: both have a C=O group, but in different positions with different properties (Fehling test).'),
        c4h8: tx('Vier Butene (ohne Ringe): Stellungs-, Ketten- und cis-trans-Isomere.', 'Four butenes (without rings): positional, chain and cis-trans isomers.'),
        c2h2cl2: tx('cis-1,2-Dichlorethen ist ein Dipol und siedet deshalb höher als das trans-Isomer, in dem sich die Teilladungen aufheben.', 'cis-1,2-dichloroethene is a dipole and therefore boils higher than the trans isomer, in which the partial charges cancel out.'),
      };
      const lighter = s.id === 'c4h10' ? (ctx.images.get('feuerzeug') as (CanvasImageSource & { width: number; height: number }) | null) : null;
      const ps = lighter && lighter.width > 0 ? (narrow ? 62 : Math.min(110, bottomH - 40)) : 0;
      const tw = narrow ? box.w - 2 * inner - (ps ? ps + 8 : 0) : box.w * 0.5 - inner - (ps ? ps + 14 : 0);
      if (ps) {
        const px = box.x + inner + tw + 8;
        drawImageFit(g, lighter!, { x: px, y: box.y + 12, w: ps, h: ps });
        text(tx('Gasfeuerzeug', 'gas lighter'), px + ps / 2, box.y + 12 + ps + 13, { size: narrow ? 11 : 12, weight: 600, color: t.muted, align: 'center' });
      }
      const head = `${s.formula}: ${n} ${tx('Isomere', 'isomers')}`;
      const nb = fourth ? { x: pad + cw + gap, y: pad + ch + gap, w: cw, h: ch } : box;
      if (fourth) drawCard(g, nb, t, t.series[0]!);
      const nw = fourth ? cw - 2 * inner : tw;
      text(head, nb.x + inner, nb.y + (narrow ? 26 : 34), { size: fitSize(head, narrow ? 18 : 22, 800, nw), weight: 800, color: t.series[0] });
      const yEnd = para(notes[s.id] ?? '', nb.x + inner, nb.y + (narrow ? 49 : 60), nw, narrow ? 13 : 14);
      const y = fourth ? box.y + 8 : yEnd;
      const rows = { x: narrow ? box.x + inner : box.x + box.w * 0.53, y: narrow ? Math.max(y + 2, box.y + (ps ? ps + 32 : 0)) : box.y + 16, w: 0, h: 0 };
      rows.w = box.x + box.w - inner - rows.x;
      rows.h = box.y + box.h - 12 - rows.y;
      if (rows.h > 22 + n * 13)
        drawValueRows(g, rows, { theme: t, title: tx('Siedetemperatur', 'Boiling point'), rows: s.list.map((m) => ({ name: m.name[lang()], value: m.bp })), selected: -1, format: (v) => `${fmt(v, 1)} °C` });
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
        figure: task.pair
          ? (r) => {
              const [a, b] = task.pair!;
              if (r.w > r.h * 1.4) {
                const w = (r.w - 10) / 2;
                drawIso(a, 'voll', { x: r.x, y: r.y, w, h: r.h }, 34);
                drawIso(b, 'voll', { x: r.x + w + 10, y: r.y, w, h: r.h }, 34);
              } else {
                const h = (r.h - 16) / 2;
                drawIso(a, 'voll', { x: r.x, y: r.y, w: r.w, h }, 34);
                drawIso(b, 'voll', { x: r.x, y: r.y + h + 16, w: r.w, h }, 34);
              }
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
      if (mode() === 'vergleich') {
        const s = set();
        ctx.readout('rel', RELATION_NAME[relation(s.list[idx(p.a) - 1]!, s.list[idx(p.b) - 1]!)][lang()]);
      } else ctx.readout('rel', null);
    }

    return {
      update(changed, source) {
        const fresh = source === 'init' || source === 'replace';
        if (source === 'input' && changed.has('set')) {
          const n = set().list.length;
          if (p.a > n || p.b > n) {
            ctx.set({ a: 1, b: 2 });
            return;
          }
        }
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
        surface.canvas.setAttribute('aria-label', ctx.t(m === 'vergleich' ? 'canvasCompare' : m === 'alle' ? 'canvasAll' : 'canvasQuiz'));
        updateReadouts();
      },
      action(id) {
        if (id === 'nextB') {
          const n = set().list.length;
          let b = idx(p.b) + 1;
          if (b > n) b = 1;
          if (b === idx(p.a)) b = b + 1 > n ? 1 : b + 1;
          ctx.set({ b });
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
      render() {
        const W = surface.width;
        const H = surface.height;
        colors = readAtomColors(surface.canvas);
        surface.begin();
        if (mode() !== 'ueben') sheet.leave();
        const m = mode();
        if (m === 'ueben') return drawQuiz(W, H);
        if (m === 'alle') return drawAll(W, H);
        drawCompare(W, H);
      },
      destroy: () => surface.destroy(),
    };
  },
});
