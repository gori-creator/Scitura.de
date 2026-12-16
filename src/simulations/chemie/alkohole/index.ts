import { defineSimulation, drawImageFit, Surface, withAlpha } from '../../../sim-core';
import { buildMolecule, drawMolecule, drawTestTube, fitMolecule, mixColor, moleculeLayout, readAtomColors, type AtomColors, type ChemTheme, type Molecule, type MoleculeStyle } from '../../../sim-core/chem';
import {
  alkanolFrame,
  alkanolName,
  checkTask,
  CLASS_NAME,
  combustion,
  formulaPlain,
  frameGeometry,
  makeTask,
  miscible,
  molarMass,
  N_MAX,
  partnerAlkane,
  SERIES,
  SETS,
  setById,
  type AlcTask,
  type Frame,
} from './model';

const L = (de: string, en: string) => ({ de, en });

type Mode = 'reihe' | 'isomere' | 'ueben';
type Sty = 'voll' | 'skelett' | 'kugel' | 'kalotte';
const STY_STYLE: Record<Sty, MoleculeStyle> = { voll: 'lewis', skelett: 'skeletal', kugel: 'ballstick', kalotte: 'spacefill' };
const STY_OPTIONS = [
  { value: 'voll', label: L('Strukturformel', 'Structural formula') },
  { value: 'skelett', label: L('Skelettformel', 'Skeletal formula') },
  { value: 'kugel', label: L('Kugel-Stab-Modell', 'Ball-and-stick model') },
  { value: 'kalotte', label: L('Kalottenmodell', 'Space-filling model') },
];

/**
 * Alkohole: homologe Reihe der Alkan-1-ole mit Siedetemperatur, Löslichkeit
 * und Vergleich mit Alkanen; Butanole und mehrwertige Alkohole; Aufgaben.
 */
export default defineSimulation({
  id: 'alkohole',
  layout: { aspect: 1.55, aspectNarrow: 0.58 },
  // Foto (Runde 20): Flasche Ethanol rechts neben der Formel des Ethanols
  images: {
    ethanol: 'ethanol.webp',
  },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'reihe', label: L('Homologe Reihe', 'Homologous series') },
        { value: 'isomere', label: L('Isomere und mehrwertige Alkohole', 'Isomers and polyhydric alcohols') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'reihe',
    },
    { key: 'n', type: 'number', label: L('Kohlenstoffatome n', 'Carbon atoms n'), min: 1, max: N_MAX, step: 1, default: 2, visibleIf: (v) => v.mode === 'reihe' },
    { key: 'sty', type: 'choice', label: L('Darstellung', 'Representation'), options: STY_OPTIONS, default: 'voll', visibleIf: (v) => v.mode === 'reihe' },
    {
      key: 'set',
      type: 'choice',
      label: L('Gruppe', 'Group'),
      options: SETS.map((s) => ({ value: s.id, label: s.name })),
      default: 'butanole',
      visibleIf: (v) => v.mode === 'isomere',
    },
    { key: 'i', type: 'number', label: L('Stoff Nr.', 'Substance no.'), min: 1, max: 4, step: 1, default: 1, visibleIf: (v) => v.mode === 'isomere' },
    { key: 'ist', type: 'choice', label: L('Darstellung', 'Representation'), options: STY_OPTIONS, default: 'voll', visibleIf: (v) => v.mode === 'isomere' },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 12, placeholder: L('eine Zahl', 'a number'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  actions: [
    { id: 'longer', label: L('+ CH₂', '+ CH₂'), primary: true, visibleIf: (v) => v.mode === 'reihe' },
    { id: 'nextIso', label: L('Nächster Stoff', 'Next substance'), primary: true, visibleIf: (v) => v.mode === 'isomere' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'next', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'reihe'
      ? L('Die OH-Gruppe ist wasserfreundlich (hydrophil), die Kohlenwasserstoffkette wasserabweisend (hydrophob). Verlängere die Kette und beobachte Siedetemperatur und Löslichkeit.', 'The OH group is water-loving (hydrophilic), the hydrocarbon chain water-repelling (hydrophobic). Extend the chain and watch the boiling point and solubility.')
      : v.mode === 'isomere'
        ? L('Wo sitzt die OH-Gruppe, und wie viele gibt es? Das bestimmt Name, Klasse und Eigenschaften.', 'Where is the OH group, and how many are there? That determines the name, class and properties.')
        : L('Bei Auswahlaufgaben gibst du die Nummer der richtigen Antwort ein.', 'For choice tasks, enter the number of the right answer.'),
  readouts: [
    { key: 'name', label: L('Name', 'Name') },
    { key: 'bp', label: L('Siedetemperatur in °C', 'Boiling point in °C') },
  ],
  presets: [
    { id: 'ethanol', label: L('Ethanol', 'Ethanol'), values: { mode: 'reihe', n: 2, sty: 'voll' } },
    { id: 'butanol', label: L('Butan-1-ol im Kalottenmodell', 'Butan-1-ol as space-filling model'), values: { mode: 'reihe', n: 4, sty: 'kalotte' } },
    { id: 'decanol', label: L('Decan-1-ol', 'Decan-1-ol'), values: { mode: 'reihe', n: 10, sty: 'skelett' } },
    { id: 'tert', label: L('Tertiärer Alkohol', 'Tertiary alcohol'), values: { mode: 'isomere', set: 'butanole', i: 4, ist: 'voll' } },
    { id: 'glycerin', label: L('Glycerin', 'Glycerol'), values: { mode: 'isomere', set: 'mehrwertig', i: 4, ist: 'kugel' } },
    { id: 'quiz', label: L('Üben', 'Practice'), values: { mode: 'ueben', qn: 1, qa: '' } },
  ],
  strings: {
    de: {
      canvas: 'Alkohole',
      canvasSeries: 'Alkoholmolekül mit markierter OH-Gruppe, Steckbrief, Reagenzgläser mit Wasser und Heptan, Diagramm der Siedetemperaturen von Alkoholen und Alkanen',
      canvasIso: 'Alkoholmolekül mit markierter OH-Gruppe, Klasse und Siedetemperaturen der Gruppe',
      canvasQuiz: 'Übungsaufgabe zu Alkoholen',
    },
    en: {
      canvas: 'Alcohols',
      canvasSeries: 'Alcohol molecule with the OH group highlighted, profile, test tubes with water and heptane, chart of boiling points of alcohols and alkanes',
      canvasIso: 'Alcohol molecule with the OH group highlighted, class and boiling points of the group',
      canvasQuiz: 'Practice task on alcohols',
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

    let task: AlcTask = makeTask(1);
    let verdict: boolean | null = null;
    let tries = 0;
    let badInput = false;
    let score = { right: 0, all: 0 };

    const fmt = (x: number, d: number) => ctx.fmt.fixed(x, d);
    const set = () => setById(p.set);
    const isoIndex = () => Math.max(1, Math.min(set().list.length, Math.round(p.i)));
    const solText = (sol: number) => (Number.isFinite(sol) ? `${ctx.fmt.num(sol, sol < 1 ? 2 : sol < 10 ? 1 : 0)} g/L` : tx('beliebig mischbar', 'fully miscible'));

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


    function toMolecule(fr: Frame, straight: boolean): Molecule {
      const { atoms, bonds } = frameGeometry(fr, straight);
      return buildMolecule({
        id: fr.id,
        name: fr.name,
        formula: '',
        atoms: atoms.map((a, i) => {
          if (!straight) return [a.el, a.x, a.y] as [string, number, number];
          // H-Atome rechtwinklig in die freien Richtungen; am O weg vom Nachbarn
          const nb = bonds.filter((b) => b[0] === i || b[1] === i).map((b) => (b[0] === i ? b[1] : b[0]));
          const taken = nb.map((j) => Math.round((Math.atan2(atoms[j]!.y - a.y, atoms[j]!.x - a.x) * 180) / Math.PI));
          const away = taken.length === 1 ? ((taken[0]! + 360) % 360) - 180 : 0;
          const order = a.el === 'O' ? [away, -90, 90, 0, 180] : [-90, 90, 180, 0];
          const free = order.filter((d, k) => order.indexOf(d) === k && !taken.some((t) => Math.abs(((t - d + 540) % 360) - 180) < 30));
          const hCount = (a.el === 'C' ? 4 : 2) - nb.length;
          return [a.el, a.x, a.y, { hAngles: free.slice(0, hCount) }] as [string, number, number, { hAngles: number[] }];
        }),
        bonds,
      });
    }

    /** Molekül zeichnen, OH-Gruppen hinterlegt; gibt Lage der O-Atome zurück */
    function drawFrame(fr: Frame, sty: Sty, box: { x: number; y: number; w: number; h: number }, highlight: boolean, max = 56): { o: { x: number; y: number }[]; bond: number } {
      const mol = toMolecule(fr, sty === 'voll');
      const style = STY_STYLE[sty];
      const bond = fitMolecule(mol, style, box.w, box.h, max);
      const cx = box.x + box.w / 2;
      const cy = box.y + box.h / 2;
      const g = surface.g;
      const pos = moleculeLayout(mol, { style, cx, cy, bond });
      const o = mol.atoms.map((a, i) => (a.el === 'O' ? pos[i]! : null)).filter((q): q is { x: number; y: number; z: number } => q !== null);
      if (highlight) {
        g.save();
        g.fillStyle = withAlpha(th().series[0]!, 0.16);
        for (const q of o) {
          g.beginPath();
          g.arc(q.x, q.y, bond * (sty === 'kalotte' ? 0.95 : 0.75), 0, Math.PI * 2);
          g.fill();
        }
        g.restore();
      }
      drawMolecule(g, mol, { style, cx, cy, bond, colors, theme: th(), colorLabels: true });
      return { o, bond };
    }

    const water = () => mixColor(th().bg, th().dark ? '#9fb4c8' : '#a9c4dc', 0.35);
    const organic = () => mixColor(th().bg, '#e2cf86', 0.5);

    /** Reagenzglas: Alkohol mit Wasser bzw. Heptan; zwei Schichten, wenn nicht mischbar */
    function tube(x: number, bottom: number, h: number, kind: 'water' | 'heptane', n: number, label: string): void {
      const a = SERIES[n - 1]!;
      const t = th();
      const mix = kind === 'water' ? miscible(a) : n >= 2;
      const base = kind === 'water' ? water() : organic();
      if (mix) drawTestTube(surface.g, { x, y: bottom, h, theme: t, level: 0.6, liquid: mixColor(base, organic(), kind === 'water' ? 0.25 : 0) });
      else drawTestTube(surface.g, { x, y: bottom, h, theme: t, level: 0.32, liquid: kind === 'water' ? water() : organic(), upper: { level: 0.28, color: kind === 'water' ? organic() : water() } });
      text(label, x, bottom + 14, { size: 11, weight: 600, color: t.muted, align: 'center' });
      const st = (mix ? tx('mischt sich', 'mixes') : tx('zwei Schichten', 'two layers')).split(' ');
      st.forEach((w, k) => text(w, x, bottom + 28 + k * 13, { size: 11, weight: 700, color: mix ? t.series[2] : t.series[3], align: 'center' }));
    }

    /* -------------------------------------------------------------- */
    /* Homologe Reihe                                                 */
    /* -------------------------------------------------------------- */

    function drawSeries(W: number, H: number): void {
      const t = th();
      const narrow = W < 600;
      const pad = narrow ? 12 : 20;
      const n = Math.round(p.n);
      const a = SERIES[n - 1]!;
      const pa = partnerAlkane(n);
      const fr = alkanolFrame(n);
      const molH = narrow ? H * 0.24 : H * 0.36;
      // Foto von Ethanol: Molekülbox um die Fotobreite kürzen, damit nichts überdeckt wird
      const ethImg = n === 2 ? (ctx.images.get('ethanol') as (CanvasImageSource & { width: number; height: number }) | null) : null;
      const showPic = !!(ethImg && ethImg.width > 0);
      const size = Math.min(molH - 14, narrow ? 70 : 120);
      const mol = drawFrame(fr, p.sty as Sty, { x: pad, y: pad + 6, w: W - 2 * pad - (showPic ? size + 10 : 0), h: molH }, true, 50);
      if (ethImg && showPic) {
        const px = W - pad - size - (narrow ? 0 : 10);
        const py = pad + 6;
        drawImageFit(surface.g, ethImg, { x: px, y: py, w: size, h: size });
        text(tx('Flasche Ethanol', 'bottle of ethanol'), px + size / 2, py + size + 10, { size: narrow ? 11 : 11.5, weight: 600, color: t.muted, align: 'center' });
      }
      const q = mol.o[0];
      if (q) text(tx('hydrophil', 'hydrophilic'), q.x + mol.bond * 0.35, q.y + mol.bond * 1.35, { size: narrow ? 11 : 12.5, weight: 800, color: t.series[0], align: 'center' });
      if (n >= 2) text(tx('hydrophob', 'hydrophobic'), pad + (W - 2 * pad - (showPic ? size + 10 : 0)) / 2 - (narrow ? 20 : 40), pad + molH + 6, { size: narrow ? 11 : 12.5, weight: 700, color: t.muted, align: 'center' });
      const top = pad + molH + (narrow ? 16 : 22);
      const cardW = narrow ? W - 2 * pad : W * 0.36;
      const fs = narrow ? 12.5 : 14;
      text(alkanolName(n)[lang()], pad, top + fs * 1.3, { size: narrow ? 19 : 22, weight: 800, color: t.series[0] });
      const q2 = combustion(n);
      const c = (k: number) => (k === 1 ? '' : `${k} `);
      const rows: [string, string][] = [
        [tx('Formel', 'Formula'), formulaPlain(n)],
        [tx('Molare Masse', 'Molar mass'), `${fmt(molarMass(n), 2)} g/mol`],
        [tx('Siedetemperatur', 'Boiling point'), `${fmt(a.bp, 1)} °C`],
        [`${pa.name[lang()]} (${fmt(pa.M, 0)} g/mol)`, `${fmt(pa.bp, 1)} °C`],
        [tx('Löslichkeit in Wasser', 'Solubility in water'), solText(a.sol)],
      ];
      let y = top + fs * 2.9;
      const keyW = narrow ? cardW * 0.5 : cardW * 0.52;
      for (const [k, v] of rows) {
        text(k, pad, y, { size: fitSize(k, fs - 1, 500, keyW - 6), weight: 500, color: t.muted });
        text(v, pad + keyW, y, { size: fitSize(v, fs, 700, cardW - keyW), weight: 700 });
        y += fs * 1.42;
      }
      const eq = `${c(q2.alc)}${formulaPlain(n)} + ${c(q2.o2)}O₂ → ${c(q2.co2)}CO₂ + ${c(q2.h2o)}H₂O`;
      text(eq, pad, y + 4, { size: fitSize(eq, fs, 700, cardW), weight: 700 });
      y += fs * 1.6;
      if (narrow) {
        const th2 = Math.min(90, H - y - pad - 54);
        tube(pad + 24, y + 6 + th2, th2, 'water', n, tx('+ Wasser', '+ water'));
        tube(pad + 92, y + 6 + th2, th2, 'heptane', n, tx('+ Heptan', '+ heptane'));
        drawChart({ x: pad + 132, y: y + 4, w: W - 2 * pad - 132, h: H - y - 4 - pad }, n);
      } else {
        const tx0 = pad + cardW + 30;
        const tubeH = Math.min(110, H - top - 74);
        tube(tx0 + 20, top + 10 + tubeH, tubeH, 'water', n, tx('+ Wasser', '+ water'));
        tube(tx0 + 90, top + 10 + tubeH, tubeH, 'heptane', n, tx('+ Heptan', '+ heptane'));
        drawChart({ x: tx0 + 140, y: top, w: W - pad - tx0 - 140, h: H - top - pad }, n);
      }
    }

    function drawChart(r0: { x: number; y: number; w: number; h: number }, n: number): void {
      let r = r0;
      const g = surface.g;
      const t = th();
      const fs = 11.5;
      text(tx('Siedetemperatur in °C', 'Boiling point in °C'), r.x, r.y + fs, { size: fs + 1, weight: 700 });
      const lg = r.x + r.w;
      r = { ...r, y: r.y + fs * 1.4, h: r.h - fs * 1.4 };
      g.save();
      g.font = `600 ${fs}px ${t.font}`;
      g.textAlign = 'right';
      g.fillStyle = t.series[0]!;
      g.fillText(tx('Alkohol', 'alcohol'), lg, r.y + fs);
      const w1 = g.measureText(tx('Alkohol', 'alcohol')).width;
      g.fillStyle = t.muted;
      g.fillText(tx('Alkan gleicher Masse', 'alkane of equal mass') + '  ·  ', lg - w1, r.y + fs);
      g.restore();
      const ax = r.x + 30;
      const top = r.y + fs * 2.4;
      const bottom = r.y + r.h - fs * 1.8;
      const vMin = -100;
      const vMax = 250;
      const Y = (v: number) => bottom - ((v - vMin) / (vMax - vMin)) * (bottom - top);
      g.save();
      g.font = `500 ${fs}px ${t.font}`;
      for (const v of [-100, 0, 100, 200]) {
        g.strokeStyle = v === 0 ? t.axis : t.grid;
        g.lineWidth = 1;
        g.beginPath();
        g.moveTo(ax, Y(v));
        g.lineTo(r.x + r.w, Y(v));
        g.stroke();
        g.fillStyle = t.muted;
        g.textAlign = 'right';
        g.textBaseline = 'middle';
        g.fillText(ctx.fmt.num(v, 0), ax - 4, Y(v));
      }
      const bw = (r.x + r.w - ax) / SERIES.length;
      SERIES.forEach((s, k) => {
        const x = ax + k * bw;
        const sel = s.n === n;
        const pa = partnerAlkane(s.n);
        const y0 = Y(0);
        g.fillStyle = withAlpha(t.muted, sel ? 0.7 : 0.3);
        const ya = Y(pa.bp);
        g.fillRect(x + bw * 0.12, Math.min(y0, ya), bw * 0.36, Math.max(1.5, Math.abs(ya - y0)));
        g.fillStyle = sel ? t.series[0]! : withAlpha(t.series[0]!, 0.35);
        const yb = Y(s.bp);
        g.fillRect(x + bw * 0.5, Math.min(y0, yb), bw * 0.36, Math.max(1.5, Math.abs(yb - y0)));
        g.fillStyle = sel ? t.text : t.muted;
        g.textAlign = 'center';
        g.textBaseline = 'top';
        g.font = `${sel ? 800 : 500} ${fs}px ${t.font}`;
        g.fillText(String(s.n), x + bw / 2, bottom + 4);
      });
      g.textAlign = 'right';
      g.textBaseline = 'top';
      g.fillStyle = t.muted;
      g.font = `500 ${fs - 1}px ${t.font}`;
      g.fillText(tx('C-Atome des Alkohols', 'carbon atoms of the alcohol'), r.x + r.w, bottom + fs + 6);
      g.restore();
    }

    /* -------------------------------------------------------------- */
    /* Isomere                                                        */
    /* -------------------------------------------------------------- */

    function drawIsomers(W: number, H: number): void {
      const g = surface.g;
      const t = th();
      const narrow = W < 600;
      const pad = narrow ? 14 : 22;
      const s = set();
      const idx = isoIndex();
      const fr = s.list[idx - 1]!;
      const leftW = narrow ? W - 2 * pad : W * 0.56;
      const molH = narrow ? H * 0.3 : H * 0.5;
      text(`${s.name[lang()]} · ${idx} ${tx('von', 'of')} ${s.list.length}`, pad, pad + 12, { size: narrow ? 12 : 13, weight: 600, color: t.muted });
      drawFrame(fr, p.ist as Sty, { x: pad, y: pad + 22, w: leftW, h: molH - 22 }, true, 62);
      let y = pad + molH + (narrow ? 20 : 30);
      const name = fr.name[lang()] + (fr.trivial ? ` (${fr.trivial[lang()]})` : '');
      text(name, pad, y, { size: fitSize(name, narrow ? 19 : 23, 800, leftW), weight: 800, color: t.series[0] });
      y += narrow ? 22 : 28;
      const fs = narrow ? 12.5 : 14;
      const ohs = frameGeometry(fr).atoms.filter((a) => a.el === 'O').length;
      const rows: [string, string][] = [
        [tx('Art', 'Type'), fr.cls ? CLASS_NAME[fr.cls][lang()] : ohs === 2 ? tx('zweiwertiger Alkohol (Diol)', 'dihydric alcohol (diol)') : tx('dreiwertiger Alkohol (Triol)', 'trihydric alcohol (triol)')],
        [tx('Siedetemperatur', 'Boiling point'), `${fmt(fr.bp, 1)} °C`],
        [tx('Löslichkeit in Wasser', 'Solubility in water'), solText(fr.sol)],
      ];
      for (const [k, v] of rows) {
        text(k, pad, y, { size: fs - 1, weight: 500, color: t.muted });
        text(v, pad + (narrow ? 140 : 170), y, { size: fitSize(v, fs, 700, leftW - (narrow ? 140 : 170)), weight: 700 });
        y += fs * 1.45;
      }
      g.font = `500 ${fs}px ${t.font}`;
      g.fillStyle = t.text;
      g.textAlign = 'left';
      g.textBaseline = 'alphabetic';
      const note = s.id === 'butanole'
        ? tx('Primär, sekundär, tertiär: An wie viele C-Atome ist das C-Atom mit der OH-Gruppe gebunden? Je kugeliger das Molekül, desto niedriger die Siedetemperatur.', 'Primary, secondary, tertiary: how many carbon atoms is the carbon with the OH group bonded to? The more spherical the molecule, the lower the boiling point.')
        : tx('Mehr OH-Gruppen bedeuten mehr Wasserstoffbrücken: höhere Siedetemperatur, zähflüssiger, süßlicher Geschmack (Glycerin).', 'More OH groups mean more hydrogen bonds: higher boiling point, more viscous, sweetish taste (glycerol).');
      y = wrapText(note, pad, y + 4, leftW, fs * 1.4, narrow ? H - pad - 140 : H - 6);
      const chart = narrow ? { x: pad, y: y + 6, w: W - 2 * pad, h: H - y - 6 - pad } : { x: pad + leftW + 24, y: pad, w: W - pad - (pad + leftW + 24), h: H - 2 * pad };
      drawIsoChart(chart, idx);
    }

    function drawIsoChart(r: { x: number; y: number; w: number; h: number }, idx: number): void {
      const g = surface.g;
      const t = th();
      const list = set().list;
      const fs = r.w < 300 ? 11 : 12;
      text(tx('Siedetemperatur in °C', 'Boiling point in °C'), r.x, r.y + fs, { size: fs + 1, weight: 700 });
      const names = list.map((x) => (x.trivial ? x.trivial[lang()] : x.name[lang()]));
      g.save();
      g.font = `600 ${fs}px ${t.font}`;
      const nameW = Math.min(Math.max(...names.map((s) => g.measureText(s).width)) + 8, r.w * 0.55);
      const top = r.y + fs * 2.2;
      const rowH = Math.min(36, (r.h - fs * 2.4) / list.length);
      const bx = r.x + nameW;
      const vMax = Math.max(...list.map((x) => x.bp)) * 1.05;
      const bw = r.w - nameW - 44;
      list.forEach((iso, k) => {
        const y = top + k * rowH;
        const sel = k === idx - 1;
        g.font = `${sel ? 800 : 500} ${fitSize(names[k]!, fs, sel ? 800 : 500, nameW - 6)}px ${t.font}`;
        g.fillStyle = sel ? t.text : t.muted;
        g.textAlign = 'right';
        g.textBaseline = 'middle';
        g.fillText(names[k]!, bx - 6, y + rowH / 2);
        g.fillStyle = sel ? t.series[0]! : withAlpha(t.series[0]!, 0.3);
        const w = (iso.bp / vMax) * bw;
        g.fillRect(bx, y + rowH * 0.18, w, rowH * 0.64);
        g.font = `${sel ? 800 : 500} ${fs}px ${t.font}`;
        g.fillStyle = sel ? t.text : t.muted;
        g.textAlign = 'left';
        g.fillText(fmt(iso.bp, 1), bx + w + 4, y + rowH / 2);
      });
      g.restore();
    }

    /* -------------------------------------------------------------- */
    /* Üben                                                           */
    /* -------------------------------------------------------------- */

    function drawQuiz(W: number, H: number): void {
      const g = surface.g;
      const t = th();
      const narrow = W < 600;
      const pad = narrow ? 18 : 32;
      const showW = task.show && !narrow ? W * 0.36 : 0;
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
        if (narrow) {
          drawFrame(task.show, 'voll', { x: pad, y, w: W - 2 * pad, h: 110 }, false, 30);
          y += 118;
        } else drawFrame(task.show, 'voll', { x: W - pad - showW, y: pad + 20, w: showW, h: Math.min(200, H * 0.45) }, false, 40);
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
            ? `${tx('Deine Antwort', 'Your answer')}: ${ans}${task.unit ? ` ${task.unit}` : ''}`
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
      if (m === 'reihe') {
        const n = Math.round(p.n);
        ctx.readout('name', alkanolName(n)[lang()]);
        ctx.readout('bp', fmt(SERIES[n - 1]!.bp, 1));
      } else if (m === 'isomere') {
        const fr = set().list[isoIndex() - 1]!;
        ctx.readout('name', fr.name[lang()]);
        ctx.readout('bp', fmt(fr.bp, 1));
      } else {
        ctx.readout('name', null);
        ctx.readout('bp', null);
      }
    }

    return {
      update(changed, source) {
        const fresh = source === 'init' || source === 'replace';
        if (source === 'input' && changed.has('set') && p.i > set().list.length) {
          ctx.set({ i: 1 });
          return;
        }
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
        const m = mode();
        surface.canvas.setAttribute('aria-label', ctx.t(m === 'reihe' ? 'canvasSeries' : m === 'isomere' ? 'canvasIso' : 'canvasQuiz'));
        updateReadouts();
      },
      action(id) {
        if (id === 'longer') {
          ctx.set({ n: p.n >= N_MAX ? 1 : Math.round(p.n) + 1 });
          return;
        }
        if (id === 'nextIso') {
          ctx.set({ i: isoIndex() >= set().list.length ? 1 : isoIndex() + 1 });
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
        if (m === 'isomere') return drawIsomers(W, H);
        drawSeries(W, H);
      },
      destroy: () => surface.destroy(),
    };
  },
});
