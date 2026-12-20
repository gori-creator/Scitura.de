import { defineSimulation, drawImageFit, roundRect, Surface, withAlpha } from '../../../sim-core';
import { buildMolecule, drawMolecule, fitMolecule, readAtomColors, type AtomColors, type ChemTheme, type Molecule, type MoleculeStyle } from '../../../sim-core/chem';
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
  layout: { aspect: 1.55, aspectNarrow: 0.58 },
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
    surface.autoZoom(720, 460);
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

    // bottom: unterste erlaubte Grundlinie – passt der Text nicht, fallen ganze Sätze vom Ende her weg (nie mitten im Satz)
    function wrapText(t: string, x: number, y: number, maxW: number, lh: number, bottom?: number): number {
      const g = surface.g;
      if (bottom !== undefined) {
        const count = (s: string): number => {
          let n = 0;
          for (const para of s.split('\n')) {
            let line = '';
            for (const word of para.split(' ')) {
              const next = line ? `${line} ${word}` : word;
              if (g.measureText(next).width > maxW && line) {
                n++;
                line = word;
              } else line = next;
            }
            n++;
          }
          return n;
        };
        const sentences: string[] = [];
        const re = /[.!?]\s+(?=[A-ZÄÖÜ])/g;
        let start = 0;
        for (let m = re.exec(t); m; m = re.exec(t)) {
          sentences.push(t.slice(start, m.index + 1));
          start = m.index + m[0].length;
        }
        sentences.push(t.slice(start));
        let k = sentences.length;
        while (k > 0 && y + (count(sentences.slice(0, k).join(' ')) - 1) * lh > bottom) k--;
        if (k === 0) return y;
        t = sentences.slice(0, k).join(' ');
      }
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

    /** Karte: Kasten mit Name, Klasse, Siedetemperatur unter dem Molekül */
    function card(m: Isomer, sty: Sty, r: { x: number; y: number; w: number; h: number }, hl: boolean, label?: string): void {
      const g = surface.g;
      const t = th();
      g.save();
      roundRect(g, r.x, r.y, r.w, r.h, 10);
      g.fillStyle = hl ? withAlpha(t.series[0]!, 0.07) : withAlpha(t.muted, 0.05);
      g.fill();
      g.strokeStyle = hl ? withAlpha(t.series[0]!, 0.5) : withAlpha(t.muted, 0.25);
      g.lineWidth = 1.2;
      g.stroke();
      g.restore();
      const small = r.w < 200;
      const fs = small ? 11.5 : 13;
      const textH = fs * 4.3;
      if (label) text(label, r.x + 8, r.y + fs + 4, { size: fs - 1, weight: 700, color: t.muted });
      drawIso(m, sty, { x: r.x + 6, y: r.y + (label ? fs + 6 : 6), w: r.w - 12, h: r.h - textH - (label ? fs + 10 : 10) }, small ? 30 : 44);
      let y = r.y + r.h - textH + fs;
      const nm = m.name[lang()];
      text(nm, r.x + r.w / 2, y, { size: fitSize(nm, fs + 1, 800, r.w - 12), weight: 800, color: hl ? t.series[0] : t.text, align: 'center' });
      y += fs * 1.3;
      const sub = m.trivial ? m.trivial[lang()] : '';
      if (sub) text(sub, r.x + r.w / 2, y, { size: fitSize(sub, fs - 1, 500, r.w - 12), weight: 500, color: t.muted, align: 'center' });
      y += fs * 1.3;
      const bp = `${m.cls[lang()]} · ${tx('Sdt.', 'b.p.')} ${fmt(m.bp, 1)} °C`;
      text(bp, r.x + r.w / 2, y, { size: fitSize(bp, fs - 1, 600, r.w - 12), weight: 600, align: 'center' });
    }

    /* -------------------------------------------------------------- */
    /* Vergleich                                                      */
    /* -------------------------------------------------------------- */

    function drawCompare(W: number, H: number): void {
      const t = th();
      const narrow = W < 600;
      const pad = narrow ? 12 : 20;
      const s = set();
      const A = s.list[idx(p.a) - 1]!;
      const B = s.list[idx(p.b) - 1]!;
      const rel = relation(A, B);
      const sty = p.sty as Sty;
      text(`${s.formula} · ${s.name[lang()]}`, pad, pad + 12, { size: narrow ? 12 : 13, weight: 600, color: t.muted });
      const top = pad + 22;
      const cardH = narrow ? H * 0.36 : H * 0.5;
      const gap = narrow ? 10 : 18;
      const cw = (W - 2 * pad - gap) / 2;
      card(A, sty, { x: pad, y: top, w: cw, h: cardH }, true, `${idx(p.a)}`);
      card(B, sty, { x: pad + cw + gap, y: top, w: cw, h: cardH }, true, `${idx(p.b)}`);
      let y = top + cardH + (narrow ? 22 : 30);
      const colW = narrow ? W - 2 * pad : W * 0.5;
      const fam = family(rel);
      const head = rel === 'gleich' ? RELATION_NAME.gleich[lang()] : RELATION_NAME[rel][lang()];
      text(head, pad, y, { size: fitSize(head, narrow ? 18 : 22, 800, colW), weight: 800, color: t.series[0] });
      y += narrow ? 18 : 22;
      if (fam) text(fam === 'stereo' ? tx('eine Form der Stereoisomerie', 'a form of stereoisomerism') : tx('eine Form der Konstitutionsisomerie', 'a form of constitutional isomerism'), pad, y, { size: narrow ? 12 : 13, weight: 600, color: t.muted });
      y += narrow ? 18 : 24;
      const g = surface.g;
      const fs = narrow ? 12.5 : 14;
      g.font = `500 ${Math.max(11, fs)}px ${t.font}`;
      g.fillStyle = t.text;
      g.textAlign = 'left';
      g.textBaseline = 'alphabetic';
      y = wrapText(RELATION_TEXT[rel][lang()], pad, y, colW, fs * 1.4);
      if (rel !== 'gleich') {
        const d = Math.abs(A.bp - B.bp);
        wrapText(tx(`Unterschied der Siedetemperaturen: ${fmt(d, 1)} °C.`, `Difference in boiling points: ${fmt(d, 1)} °C.`), pad, y + 2, colW, fs * 1.4);
        y += fs * 1.4;
      }
      const tree = narrow ? { x: pad, y: y + 8, w: W - 2 * pad, h: H - y - 8 - pad } : { x: pad + colW + 24, y: top + cardH + 14, w: W - 2 * pad - colW - 24, h: H - pad - (top + cardH + 14) };
      drawTree(tree, rel);
    }

    /** Stammbaum der Isomerie-Arten mit hervorgehobenem Zweig */
    function drawTree(r: { x: number; y: number; w: number; h: number }, rel: Relation): void {
      const g = surface.g;
      const t = th();
      const fs = r.w < 330 ? 11 : 12;
      const rows = [r.y + fs * 1.2, r.y + r.h * 0.42, r.y + r.h * 0.82];
      const fam = family(rel);
      const leaves: { key: Relation | 'spiegel'; label: string; fam: 'konstitution' | 'stereo' }[] = [
        { key: 'kette', label: tx('Kette', 'chain'), fam: 'konstitution' },
        { key: 'stellung', label: tx('Stellung', 'position'), fam: 'konstitution' },
        { key: 'funktion', label: tx('Funktion', 'function'), fam: 'konstitution' },
        { key: 'cistrans', label: 'cis/trans', fam: 'stereo' },
        { key: 'spiegel', label: tx('Spiegelbild', 'mirror image'), fam: 'stereo' },
      ];
      const lx = (k: number) => r.x + ((k + 0.5) / leaves.length) * r.w;
      const kx = (lx(0) + lx(2)) / 2;
      const sx = (lx(3) + lx(4)) / 2;
      const rx = r.x + r.w / 2;
      const on = (col: boolean) => (col ? t.series[0]! : withAlpha(t.muted, 0.6));
      const line = (x1: number, y1: number, x2: number, y2: number, hl: boolean) => {
        g.strokeStyle = on(hl);
        g.lineWidth = hl ? 2.5 : 1.2;
        g.beginPath();
        g.moveTo(x1, y1);
        g.lineTo(x2, y2);
        g.stroke();
      };
      g.save();
      line(rx, rows[0]! + 6, kx, rows[1]! - fs, fam === 'konstitution');
      line(rx, rows[0]! + 6, sx, rows[1]! - fs, fam === 'stereo');
      leaves.forEach((lf, k) => line(lf.fam === 'konstitution' ? kx : sx, rows[1]! + 6, lx(k), rows[2]! - fs, lf.key === rel));
      g.restore();
      text(tx('Isomerie', 'Isomerism'), rx, rows[0]!, { size: fs + 1, weight: 800, align: 'center', color: fam ? t.series[0] : t.text });
      text(tx('Konstitution', 'constitutional'), kx, rows[1]!, { size: fs, weight: fam === 'konstitution' ? 800 : 600, align: 'center', color: fam === 'konstitution' ? t.series[0] : t.muted });
      text(tx('Stereo', 'stereo'), sx, rows[1]!, { size: fs, weight: fam === 'stereo' ? 800 : 600, align: 'center', color: fam === 'stereo' ? t.series[0] : t.muted });
      // Passen die Blätter nicht nebeneinander, steht jedes zweite eine Zeile tiefer
      g.save();
      g.font = `700 ${Math.max(11, fs)}px ${t.font}`;
      const stagger = leaves.some((lf) => g.measureText(lf.label).width > r.w / leaves.length - 4);
      g.restore();
      const ly = (k: number) => rows[2]! + (stagger && k % 2 === 1 ? fs * 1.3 : 0);
      leaves.forEach((lf, k) => text(lf.label, lx(k), ly(k), { size: fitSize(lf.label, fs, 700, stagger ? (2 * r.w) / leaves.length - 4 : r.w / leaves.length - 4), weight: lf.key === rel ? 800 : 600, align: 'center', color: lf.key === rel ? t.series[0] : t.muted }));
      text(tx('→ Chiralität', '→ chirality'), lx(4), rows[2]! + fs * 1.3 * (stagger ? 2 : 1), { size: fs - 1, weight: 500, align: 'center', color: t.muted });
    }

    /* -------------------------------------------------------------- */
    /* Alle Isomere                                                   */
    /* -------------------------------------------------------------- */

    function drawAll(W: number, H: number): void {
      const t = th();
      const narrow = W < 600;
      const pad = narrow ? 12 : 20;
      const s = set();
      const n = s.list.length;
      text(`${s.formula}: ${n} ${tx('Isomere', 'isomers')}`, pad, pad + 16, { size: narrow ? 17 : 20, weight: 800, color: t.series[0] });
      const top = pad + 30;
      const cols = narrow ? 2 : n;
      const rowsN = Math.ceil(n / cols);
      const gap = 10;
      const noteH = narrow ? 70 : s.id === 'c4h10' ? 86 : 60;
      const cw = (W - 2 * pad - gap * (cols - 1)) / cols;
      const ch = Math.min(narrow ? 220 : Math.max(200, cw * 1.25), (H - top - pad - noteH - gap * (rowsN - 1)) / rowsN);
      s.list.forEach((m, k) => card(m, p.sty as Sty, { x: pad + (k % cols) * (cw + gap), y: top + Math.floor(k / cols) * (ch + gap), w: cw, h: ch }, false));
      const y = top + rowsN * (ch + gap) + 14;
      const g = surface.g;
      const fs = narrow ? 12.5 : 14;
      g.font = `500 ${Math.max(11, fs)}px ${t.font}`;
      g.fillStyle = t.text;
      g.textAlign = 'left';
      g.textBaseline = 'alphabetic';
      const notes: Record<string, string> = {
        c4h10: tx('Das verzweigte Isobutan siedet tiefer: Seine Moleküle sind kompakter und ziehen sich schwächer an.', 'Branched isobutane boils lower: its molecules are more compact and attract each other less.'),
        c2h6o: tx('Gleiche Formel, über 100 °C Unterschied: Nur Ethanol bildet Wasserstoffbrücken.', 'Same formula, more than 100 °C difference: only ethanol forms hydrogen bonds.'),
        c3h8o: tx('Zwei Alkohole und ein Ether. Die Alkohole sieden viel höher als der Ether.', 'Two alcohols and one ether. The alcohols boil much higher than the ether.'),
        c3h6o: tx('Aldehyd und Keton: Beide haben eine C=O-Gruppe, aber an verschiedener Stelle mit verschiedenen Eigenschaften (Fehling-Probe).', 'Aldehyde and ketone: both have a C=O group, but in different positions with different properties (Fehling test).'),
        c4h8: tx('Vier Butene (ohne Ringe): Stellungs-, Ketten- und cis-trans-Isomere.', 'Four butenes (without rings): positional, chain and cis-trans isomers.'),
        c2h2cl2: tx('cis-1,2-Dichlorethen ist ein Dipol und siedet deshalb höher als das trans-Isomer, in dem sich die Teilladungen aufheben.', 'cis-1,2-dichloroethene is a dipole and therefore boils higher than the trans isomer, in which the partial charges cancel out.'),
      };
      const lighter = s.id === 'c4h10' ? (ctx.images.get('feuerzeug') as (CanvasImageSource & { width: number; height: number }) | null) : null;
      const ps = Math.min(noteH - 4, H - y - pad + 4, 54);
      const showPhoto = !!lighter && lighter.width > 0 && ps >= 40;
      if (showPhoto) {
        drawImageFit(surface.g, lighter!, { x: W - pad - ps, y: y - 4, w: ps, h: ps });
        text(tx('Gasfeuerzeug', 'gas lighter'), W - pad - ps / 2, y + ps + 8, { size: 10.5, weight: 600, color: t.muted, align: 'center' });
      }
      wrapText(notes[s.id] ?? '', pad, y + fs, W - 2 * pad - (showPhoto ? ps + 10 : 0), fs * 1.4);
    }

    /* -------------------------------------------------------------- */
    /* Üben                                                           */
    /* -------------------------------------------------------------- */

    function drawQuiz(W: number, H: number): void {
      const g = surface.g;
      const t = th();
      const narrow = W < 600;
      const pad = narrow ? 18 : 32;
      const showW = task.pair && !narrow ? W * 0.36 : 0;
      const maxW = Math.min(W - 2 * pad - showW, 760);
      let y = pad;
      g.textAlign = 'left';
      g.textBaseline = 'top';
      g.font = `700 ${narrow ? 13 : 15}px ${t.font}`;
      g.fillStyle = t.series[0]!;
      g.fillText(`${tx('Aufgabe', 'Task')} ${p.qn} · ${task.level === 1 ? tx('Grundniveau', 'Basic level') : tx('erhöhtes Niveau', 'Advanced level')}`, pad, y);
      y += narrow ? 24 : 30;
      const fs = narrow ? 15 : 17;
      g.font = `600 ${Math.max(11, fs)}px ${t.font}`;
      g.fillStyle = t.text;
      y = wrapText(task.text[lang()], pad, y, maxW, fs * 1.35) + 4;
      if (task.pair) {
        if (narrow) {
          const hw = (W - 2 * pad - 10) / 2;
          drawIso(task.pair[0], 'voll', { x: pad, y, w: hw, h: 100 }, 26);
          drawIso(task.pair[1], 'voll', { x: pad + hw + 10, y, w: hw, h: 100 }, 26);
          y += 108;
        } else {
          const bh = Math.min(150, H * 0.33);
          drawIso(task.pair[0], 'voll', { x: W - pad - showW, y: pad + 10, w: showW, h: bh }, 34);
          drawIso(task.pair[1], 'voll', { x: W - pad - showW, y: pad + 20 + bh, w: showW, h: bh }, 34);
        }
        g.textAlign = 'left';
        g.textBaseline = 'top';
      }
      if (task.choices) {
        g.font = `600 ${Math.max(11, fs - 2)}px ${t.font}`;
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
        const m = mode();
        if (m === 'ueben') return drawQuiz(W, H);
        if (m === 'alle') return drawAll(W, H);
        drawCompare(W, H);
      },
      destroy: () => surface.destroy(),
    };
  },
});
