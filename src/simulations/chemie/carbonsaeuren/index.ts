import { defineSimulation, drawImageFit, subText, Surface, withAlpha } from '../../../sim-core';
import { buildMolecule, drawMolecule, drawTestTube, fitMolecule, mixColor, moleculeLayout, readAtomColors, readIndicatorColors, type AtomColors, type ChemTheme, type Molecule, type MoleculeStyle } from '../../../sim-core/chem';
import {
  acid,
  acidFrame,
  zigzagFrame,
  acidPH,
  ALCOHOL_BP,
  alcoholName,
  checkTask,
  formula,
  hCounts,
  miscible,
  molarMass,
  N_MAX,
  protolysis,
  SERIES,
  STRENGTH,
  strengthById,
  taskFor,
  type AcidTask,
  type Frame,
} from './model';

const L = (de: string, en: string) => ({ de, en });

type Mode = 'reihe' | 'staerke' | 'ueben';
type Sty = 'voll' | 'skelett' | 'kugel' | 'kalotte';
const STY_STYLE: Record<Sty, MoleculeStyle> = { voll: 'lewis', skelett: 'skeletal', kugel: 'ballstick', kalotte: 'spacefill' };
const STY_OPTIONS = [
  { value: 'voll', label: L('Strukturformel', 'Structural formula') },
  { value: 'skelett', label: L('Skelettformel', 'Skeletal formula') },
  { value: 'kugel', label: L('Kugel-Stab-Modell', 'Ball-and-stick model') },
  { value: 'kalotte', label: L('Kalottenmodell', 'Space-filling model') },
];
const C_OPTIONS = ['1', '0.1', '0.01', '0.001'];

/**
 * Carbonsäuren: homologe Reihe der Alkansäuren mit Stoffeigenschaften,
 * Säurestärke mit pH und Protolysegrad, Einfluss von Chlor-Atomen; Aufgaben.
 */
export default defineSimulation({
  id: 'carbonsaeuren',
  layout: { aspect: 1.55, aspectNarrow: 0.58 },
  // Fotos: Speiseessig beim Steckbrief der Ethansäure (Runde 19); Ameise, Brot, Butter, Kokosfett bei Methan-, Propan-, Butan-, Hexan- und Octansäure (Runde 20)
  images: {
    essig: 'essig.webp',
    ameise: 'ameise.webp',
    brot: 'brot.webp',
    butter: 'butter.webp',
    kokosfett: 'kokosfett.webp',
  },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'reihe', label: L('Homologe Reihe', 'Homologous series') },
        { value: 'staerke', label: L('Säurestärke', 'Acid strength') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'reihe',
    },
    { key: 'n', type: 'number', label: L('Kohlenstoffatome n', 'Carbon atoms n'), min: 1, max: N_MAX, step: 1, default: 2, visibleIf: (v) => v.mode === 'reihe' },
    { key: 'sty', type: 'choice', label: L('Darstellung', 'Representation'), options: STY_OPTIONS, default: 'voll', visibleIf: (v) => v.mode === 'reihe' },
    {
      key: 'sr',
      type: 'choice',
      label: L('Säure', 'Acid'),
      options: STRENGTH.map((s) => ({ value: s.id, label: s.name })),
      default: 'essig',
      visibleIf: (v) => v.mode === 'staerke',
    },
    {
      key: 'c',
      type: 'choice',
      label: L('Konzentration', 'Concentration'),
      options: C_OPTIONS.map((c) => ({ value: c, label: L(`${c.replace('.', ',')} mol/L`, `${c} mol/L`) })),
      default: '0.1',
      visibleIf: (v) => v.mode === 'staerke',
    },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 12, placeholder: L('eine Zahl', 'a number'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  actions: [
    { id: 'longer', label: L('+ CH₂', '+ CH₂'), primary: true, visibleIf: (v) => v.mode === 'reihe' },
    { id: 'nextAcid', label: L('Nächste Säure', 'Next acid'), primary: true, visibleIf: (v) => v.mode === 'staerke' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'next', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'reihe'
      ? L('Die Carboxygruppe –COOH macht die Säure aus. Verlängere die Kette und beobachte Siedetemperatur, Löslichkeit und Geruch.', 'The carboxy group –COOH makes the acid. Extend the chain and watch the boiling point, solubility and smell.')
      : v.mode === 'staerke'
        ? L('Carbonsäuren sind schwache Säuren: Nur ein kleiner Teil der Moleküle gibt sein Proton ab. Chlor-Atome machen die Säure stärker.', 'Carboxylic acids are weak acids: only a small fraction of the molecules releases its proton. Chlorine atoms make the acid stronger.')
        : L('Bei Auswahlaufgaben gibst du die Nummer der richtigen Antwort ein.', 'For choice tasks, enter the number of the right answer.'),
  readouts: [
    { key: 'name', label: L('Name', 'Name') },
    { key: 'val', label: L('Wert', 'Value') },
  ],
  presets: [
    { id: 'essig', label: L('Essigsäure', 'Acetic acid'), values: { mode: 'reihe', n: 2, sty: 'voll' } },
    { id: 'butter', label: L('Buttersäure im Kalottenmodell', 'Butyric acid as space-filling model'), values: { mode: 'reihe', n: 4, sty: 'kalotte' } },
    { id: 'decan', label: L('Decansäure', 'Decanoic acid'), values: { mode: 'reihe', n: 10, sty: 'skelett' } },
    { id: 'ph', label: L('pH von Essigsäure', 'pH of acetic acid'), values: { mode: 'staerke', sr: 'essig', c: '0.1' } },
    { id: 'chlor', label: L('Trichloressigsäure', 'Trichloroacetic acid'), values: { mode: 'staerke', sr: 'cl3', c: '0.1' } },
    { id: 'quiz', label: L('Üben', 'Practice'), values: { mode: 'ueben', qn: 1, qa: '' } },
  ],
  strings: {
    de: {
      canvas: 'Carbonsäuren',
      canvasSeries: 'Säuremolekül mit markierter Carboxygruppe, Steckbrief, Reagenzglas mit Wasser, Diagramm der Siedetemperaturen von Säuren und Alkoholen',
      canvasStrength: 'Protolysegleichung mit Strukturformeln, pH-Skala mit Wert der Lösung, Diagramm der pK_S-Werte',
      canvasQuiz: 'Übungsaufgabe zu Carbonsäuren',
    },
    en: {
      canvas: 'Carboxylic acids',
      canvasSeries: 'Acid molecule with the carboxy group highlighted, profile, test tube with water, chart of boiling points of acids and alcohols',
      canvasStrength: 'Protolysis equation with structural formulas, pH scale with the value of the solution, chart of pKa values',
      canvasQuiz: 'Practice task on carboxylic acids',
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

    let task: AcidTask = taskFor(1);
    let verdict: boolean | null = null;
    let tries = 0;
    let badInput = false;
    let score = { right: 0, all: 0 };

    const fmt = (x: number, d: number) => ctx.fmt.fixed(x, d);
    const nSel = () => Math.max(1, Math.min(N_MAX, Math.round(p.n)));
    const conc = () => (C_OPTIONS.includes(p.c) ? Number(p.c) : 0.1);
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

    const g0 = () => surface.g;
    function text(t: string, x: number, y: number, o: { color?: string; size?: number; weight?: number; align?: CanvasTextAlign; base?: CanvasTextBaseline } = {}): void {
      // „pK_S“ als echter Index (K mit tiefgestelltem S)
      if (t.includes('_')) {
        subText(g0(), t, x, y, { size: Math.max(11, o.size ?? 12), family: th().font, weight: o.weight ?? 600, color: o.color ?? th().text, align: o.align ?? 'left', baseline: o.base ?? 'alphabetic' });
        return;
      }
      const g = g0();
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

    function toMolecule(f0: Frame, sty: Sty): Molecule {
      const h = hCounts(f0);
      // Skelettformel als Zickzack (Knicke = C-Atome), sonst die gerade Lage mit H-Atomen
      const f = sty === 'skelett' ? zigzagFrame(f0) : f0;
      return buildMolecule({
        id: 'acid',
        name: L('', ''),
        formula: '',
        atoms: f.atoms.map(([el, x, y, ch], i) => {
          // H-Atome rechtwinklig in die freien Richtungen; am O weg vom Nachbarn
          const nb = f.bonds.filter((b) => b[0] === i || b[1] === i).map((b) => (b[0] === i ? b[1] : b[0]));
          const taken = nb.map((j) => Math.round((Math.atan2(f.atoms[j]![2] - y, f.atoms[j]![1] - x) * 180) / Math.PI));
          const away = taken.length === 1 ? ((taken[0]! + 360) % 360) - 180 : 0;
          const order = el === 'O' ? [away, -90, 90, 0, 180] : f.atoms.length === 3 ? [180, 90, -90, 0] : [-90, 90, 180, 0];
          const free = order.filter((d, k) => order.indexOf(d) === k && !taken.some((t) => Math.abs(((t - d + 540) % 360) - 180) < 30));
          return [el, x, y, { hAngles: free.slice(0, h[i]), ...(ch ? { charge: ch } : {}) }] as [string, number, number, { hAngles: number[]; charge?: number }];
        }),
        bonds: f.bonds.map(([a, b, o]) => [a, b, o ?? 1] as [number, number, 1 | 2]),
      });
    }

    /** Molekül mit hinterlegter Carboxygruppe; gibt Mittelpunkt der Gruppe zurück */
    function drawFrame(f: Frame, sty: Sty, box: { x: number; y: number; w: number; h: number }, o: { max?: number; highlight?: boolean } = {}): { gx: number; gy: number; bond: number; right: number } {
      const mol = toMolecule(f, sty);
      const style = STY_STYLE[sty];
      const bond = fitMolecule(mol, style, box.w, box.h, o.max ?? 52);
      const cx = box.x + box.w / 2;
      const cy = box.y + box.h / 2;
      const g = surface.g;
      const t = th();
      const pos = moleculeLayout(mol, { style, cx, cy, bond });
      let gx = 0;
      let gy = 0;
      const right = Math.max(...pos.map((q) => q.x)) + bond * 0.45;
      for (const j of f.group) {
        gx += pos[j]!.x / f.group.length;
        gy += pos[j]!.y / f.group.length;
      }
      if (o.highlight !== false) {
        g.save();
        g.fillStyle = withAlpha(t.series[0]!, 0.15);
        for (const j of f.group) {
          const q = pos[j]!;
          g.beginPath();
          g.arc(q.x, q.y, bond * (sty === 'kalotte' ? 0.9 : 0.62), 0, Math.PI * 2);
          g.fill();
        }
        g.restore();
      }
      drawMolecule(g, mol, { style, cx, cy, bond, colors, theme: t, colorLabels: true });
      return { gx, gy, bond, right };
    }

    const water = () => mixColor(th().bg, th().dark ? '#9fb4c8' : '#a9c4dc', 0.35);
    const organic = () => mixColor(th().bg, '#e2cf86', 0.5);

    /* -------------------------------------------------------------- */
    /* Homologe Reihe                                                 */
    /* -------------------------------------------------------------- */

    /** Alltagsfoto zu einzelnen Säuren der Reihe */
    const SERIES_PHOTO: Record<number, { key: string; cap: { de: string; en: string } }> = {
      1: { key: 'ameise', cap: { de: 'Ameise', en: 'ant' } },
      2: { key: 'essig', cap: { de: 'Speiseessig', en: 'vinegar' } },
      3: { key: 'brot', cap: { de: 'Brot', en: 'bread' } },
      4: { key: 'butter', cap: { de: 'Butter', en: 'butter' } },
      6: { key: 'kokosfett', cap: { de: 'Kokosfett', en: 'coconut fat' } },
      8: { key: 'kokosfett', cap: { de: 'Kokosfett', en: 'coconut fat' } },
    };

    function drawSeries(W: number, H: number): void {
      const t = th();
      const narrow = W < 600;
      const pad = narrow ? 12 : 20;
      const n = nSel();
      const a = acid(n);
      const molH = narrow ? H * 0.24 : H * 0.36;
      const m = drawFrame(acidFrame(n), p.sty as Sty, { x: pad, y: pad + 6, w: W - 2 * pad, h: molH }, { max: 50 });
      text(tx('Carboxygruppe', 'carboxy group'), m.gx + m.bond * 0.67, Math.min(pad + molH + 6, m.gy + m.bond * 1.5), { size: narrow ? 11 : 12.5, weight: 800, color: t.series[0], align: 'center' });
      const top = pad + molH + (narrow ? 16 : 22);
      const cardW = narrow ? W - 2 * pad : W * 0.4;
      const fs = narrow ? 12.5 : 14;
      const title = a.trivial ? `${a.name[lang()]} (${a.trivial[lang()]})` : a.name[lang()];
      text(title, pad, top + fs * 1.3, { size: fitSize(title, narrow ? 19 : 22, 800, cardW), weight: 800, color: t.series[0] });
      const pic = SERIES_PHOTO[n];
      if (pic) {
        // Alltagsfoto oben rechts, rechts neben dem Molekül (nur wenn dort Platz bleibt)
        const img = ctx.images.get(pic.key) as (CanvasImageSource & { width: number; height: number }) | null;
        const px0 = m.right + 12;
        const ph = Math.min(narrow ? 66 : 150, W - pad - px0, molH - 4);
        if (img && img.width > 0 && ph >= (narrow ? 44 : 60)) {
          const px = W - pad - ph;
          drawImageFit(surface.g, img, { x: px, y: pad + 2, w: ph, h: ph });
          text(pic.cap[lang()], px + ph / 2, pad + 2 + ph + 11, { size: fs - 1.5, weight: 600, color: t.muted, align: 'center' });
        }
      }
      const rows: [string, string][] = [
        [tx('Formel', 'Formula'), formula(n)],
        [tx('Molare Masse', 'Molar mass'), `${fmt(molarMass(n), 2)} g/mol`],
        [tx('Siedetemperatur', 'Boiling point'), `${fmt(a.bp, 1)} °C`],
        [tx('Schmelztemperatur', 'Melting point'), `${fmt(a.mp, 1)} °C (${a.mp > 20 ? tx('bei 20 °C fest', 'solid at 20 °C') : tx('bei 20 °C flüssig', 'liquid at 20 °C')})`],
        [tx('Löslichkeit in Wasser', 'Solubility in water'), solText(a.sol)],
        [tx('pK_S-Wert', 'pK_a'), fmt(a.pKa, 2)],
      ];
      let y = top + fs * 2.9;
      const keyW = cardW * 0.44;
      for (const [k, v] of rows) {
        text(k, pad, y, { size: fitSize(k, fs - 1, 500, keyW - 6), weight: 500, color: t.muted });
        text(v, pad + keyW, y, { size: fitSize(v, fs, 700, cardW - keyW), weight: 700 });
        y += fs * 1.42;
      }
      const g = surface.g;
      g.font = `500 ${fs - 1}px ${t.font}`;
      g.fillStyle = t.text;
      g.textAlign = 'left';
      g.textBaseline = 'alphabetic';
      y = wrapText(a.info[lang()], pad, y + 2, cardW, (fs - 1) * 1.35);
      if (narrow) {
        const th2 = Math.min(90, H - y - pad - 40);
        tube(pad + 30, y + 6 + th2, th2, n);
        drawChart({ x: pad + 74, y: y, w: W - 2 * pad - 74, h: H - y - pad }, n);
      } else {
        const tx0 = pad + cardW + 30;
        const tubeH = Math.min(110, H - top - 60);
        tube(tx0 + 24, top + 10 + tubeH, tubeH, n);
        drawChart({ x: tx0 + 70, y: top, w: W - pad - tx0 - 70, h: H - top - pad }, n);
      }
    }

    /** Reagenzglas: Säure mit Wasser; zwei Schichten, wenn kaum löslich */
    function tube(x: number, bottom: number, h: number, n: number): void {
      const t = th();
      const a = acid(n);
      const mix = miscible(a);
      if (mix) drawTestTube(surface.g, { x, y: bottom, h, theme: t, level: 0.6, liquid: mixColor(water(), organic(), 0.2) });
      else drawTestTube(surface.g, { x, y: bottom, h, theme: t, level: 0.32, liquid: water(), upper: { level: 0.28, color: organic() } });
      text(tx('+ Wasser', '+ water'), x, bottom + 14, { size: 11, weight: 600, color: t.muted, align: 'center' });
      // endliche Löslichkeit (Pentansäure, 40 g/L) ist nicht „beliebig mischbar“
      const st = (mix ? (Number.isFinite(a.sol) ? tx('begrenzt löslich', 'partly soluble') : tx('mischt sich', 'mixes')) : tx('zwei Schichten', 'two layers')).split(' ');
      st.forEach((w, k) => text(w, x, bottom + 28 + k * 13, { size: 11, weight: 700, color: mix ? t.series[2] : t.series[3], align: 'center' }));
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
      g.fillText(tx('Säure', 'acid'), lg, r.y + fs);
      const w1 = g.measureText(tx('Säure', 'acid')).width;
      g.fillStyle = t.muted;
      g.fillText(tx('Alkohol', 'alcohol') + '  ·  ', lg - w1, r.y + fs);
      g.restore();
      const ax = r.x + 30;
      const top = r.y + fs * 2.4;
      const bottom = r.y + r.h - fs * 1.8;
      const vMax = 300;
      const Y = (v: number) => bottom - (v / vMax) * (bottom - top);
      g.save();
      g.font = `500 ${fs}px ${t.font}`;
      for (const v of [0, 100, 200, 300]) {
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
        g.fillStyle = withAlpha(t.muted, sel ? 0.7 : 0.3);
        const ya = Y(ALCOHOL_BP[k]!);
        g.fillRect(x + bw * 0.12, ya, bw * 0.36, Y(0) - ya);
        g.fillStyle = sel ? t.series[0]! : withAlpha(t.series[0]!, 0.35);
        const yb = Y(s.bp);
        g.fillRect(x + bw * 0.5, yb, bw * 0.36, Y(0) - yb);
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
      g.fillText(tx('C-Atome', 'carbon atoms'), r.x + r.w, bottom + fs + 6);
      g.restore();
    }

    /* -------------------------------------------------------------- */
    /* Säurestärke                                                    */
    /* -------------------------------------------------------------- */

    function drawStrength(W: number, H: number): void {
      const g = surface.g;
      const t = th();
      const narrow = W < 600;
      const pad = narrow ? 12 : 20;
      const s = strengthById(p.sr);
      const c = conc();
      const pH = acidPH(s.pKa, c);
      const alpha = protolysis(s.pKa, pH);
      // Gleichung mit Strukturformeln
      const eqH = narrow ? H * 0.43 : H * 0.4;
      text(tx('Protolyse in Wasser', 'Protolysis in water'), pad, pad + 12, { size: narrow ? 12 : 13, weight: 600, color: t.muted });
      const fsE = narrow ? 13 : 15;
      if (narrow) {
        const h2 = (eqH - 36) / 2;
        drawFrame(s.frame(), 'voll', { x: pad, y: pad + 18, w: W * 0.62, h: h2 }, { max: 42 });
        text('+ H₂O', W * 0.62 + 30, pad + 18 + h2 / 2 + 5, { size: fsE, weight: 700, align: 'center' });
        text('⇌', W / 2, pad + 18 + h2 + 14, { size: fsE + 4, weight: 700, align: 'center' });
        drawFrame(s.anion(), 'voll', { x: pad, y: pad + 22 + h2 + 14, w: W * 0.62, h: h2 }, { max: 42 });
        text('+ H₃O⁺', W * 0.62 + 30, pad + 36 + h2 * 1.5 + 5, { size: fsE, weight: 700, align: 'center' });
      } else {
        const bw = (W - 2 * pad - 210) / 2;
        const y0 = pad + 22;
        const cy = y0 + (eqH - 22) / 2;
        drawFrame(s.frame(), 'voll', { x: pad, y: y0, w: bw, h: eqH - 22 }, { max: 44 });
        text('+ H₂O', pad + bw + 32, cy + 5, { size: fsE, weight: 700, align: 'center' });
        text('⇌', pad + bw + 105, cy + 7, { size: fsE + 8, weight: 700, align: 'center' });
        drawFrame(s.anion(), 'voll', { x: pad + bw + 140, y: y0, w: bw, h: eqH - 22 }, { max: 44 });
        text('+ H₃O⁺', W - pad - 30, cy + 5, { size: fsE, weight: 700, align: 'center' });
      }
      // Kennzahlen und pH-Skala
      let y = pad + eqH + (narrow ? 10 : 18);
      const colW = narrow ? W - 2 * pad : W * 0.46;
      const fs = narrow ? 12.5 : 14;
      text(`${s.name[lang()]} · ${s.formula}`, pad, y + fs, { size: fitSize(`${s.name[lang()]} · ${s.formula}`, narrow ? 17 : 20, 800, colW), weight: 800, color: t.series[0] });
      y += fs * 2.6;
      const rows: [string, string][] = [
        [tx('pK_S-Wert', 'pK_a'), fmt(s.pKa, 2)],
        [tx('Konzentration', 'Concentration'), `${ctx.fmt.num(c, c < 0.01 ? 3 : c < 0.1 ? 2 : 1)} mol/L`],
        [tx('pH-Wert der Lösung', 'pH of the solution'), fmt(pH, 2)],
        [tx('Protolysegrad α', 'Degree of protolysis α'), `${ctx.fmt.num(alpha * 100, alpha < 0.1 ? 2 : 1)} %`],
      ];
      for (const [k, v] of rows) {
        text(k, pad, y, { size: fitSize(k, fs - 1, 500, colW * 0.55 - 6), weight: 500, color: t.muted });
        text(v, pad + colW * 0.55, y, { size: fs, weight: 700 });
        y += fs * 1.45;
      }
      y = drawPhScale({ x: pad, y: y + 4, w: colW }, pH) + 6;
      g.font = `500 ${fs - 1}px ${t.font}`;
      g.fillStyle = t.text;
      g.textAlign = 'left';
      g.textBaseline = 'alphabetic';
      const note = s.id.startsWith('cl')
        ? tx('Chlor zieht Elektronen von der Carboxygruppe ab. Das Proton löst sich leichter, das Anion ist stabiler: Jedes weitere Cl-Atom macht die Säure stärker.', 'Chlorine draws electrons away from the carboxy group. The proton is released more easily and the anion is more stable: each additional Cl atom makes the acid stronger.')
        : tx('Im Anion verteilt sich die negative Ladung auf beide O-Atome. Trotzdem gibt nur ein kleiner Teil der Moleküle das Proton ab: Carbonsäuren sind schwache Säuren.', 'In the anion the negative charge is spread over both O atoms. Still, only a small fraction of the molecules releases the proton: carboxylic acids are weak acids.');
      if (!narrow) wrapText(note, pad, y + fs, colW, (fs - 1) * 1.35, H - 6);
      const chart = narrow ? { x: pad, y: y + 4, w: W - 2 * pad, h: H - y - 4 - pad } : { x: pad + colW + 30, y: pad + eqH + 18, w: W - 2 * pad - colW - 30, h: H - pad - (pad + eqH + 18) };
      drawPkaChart(chart, s.id);
    }

    /** pH-Skala 0–14 in Indikatorfarben mit Marke; gibt die Unterkante zurück */
    function drawPhScale(r: { x: number; y: number; w: number }, pH: number): number {
      const g = surface.g;
      const t = th();
      const pal = readIndicatorColors(surface.canvas);
      const stops = [pal.red, pal.orange, pal.yellow, pal.green, pal.blue, pal.violet];
      const h = 14;
      const lg = g.createLinearGradient(r.x, 0, r.x + r.w, 0);
      stops.forEach((col, k) => lg.addColorStop(k / (stops.length - 1), col));
      g.save();
      g.fillStyle = lg;
      g.fillRect(r.x, r.y, r.w, h);
      g.font = `500 11px ${t.font}`;
      g.fillStyle = t.muted;
      g.textAlign = 'center';
      g.textBaseline = 'top';
      for (let v = 0; v <= 14; v += 2) g.fillText(String(v), r.x + (v / 14) * r.w, r.y + h + 3);
      const mx = r.x + (Math.max(0, Math.min(14, pH)) / 14) * r.w;
      g.fillStyle = t.text;
      g.beginPath();
      g.moveTo(mx, r.y - 1);
      g.lineTo(mx - 6, r.y - 10);
      g.lineTo(mx + 6, r.y - 10);
      g.closePath();
      g.fill();
      g.restore();
      return r.y + h + 16;
    }

    function drawPkaChart(r: { x: number; y: number; w: number; h: number }, sel: string): void {
      const g = surface.g;
      const t = th();
      const fs = r.w < 300 ? 11 : 12;
      text(tx('pK_S-Werte: je kleiner, desto stärker', 'pK_a values: the smaller, the stronger'), r.x, r.y + fs, { size: fitSize(tx('pK_S-Werte: je kleiner, desto stärker', 'pK_a values: the smaller, the stronger'), fs + 1, 700, r.w), weight: 700 });
      g.save();
      g.font = `600 ${fs}px ${t.font}`;
      const names = STRENGTH.map((s) => s.name[lang()]);
      const nameW = Math.min(Math.max(...names.map((s) => g.measureText(s).width)) + 8, r.w * 0.5);
      const top = r.y + fs * 2;
      const rowH = Math.min(28, (r.h - fs * 2.2) / STRENGTH.length);
      const bx = r.x + nameW;
      const bw = r.w - nameW - 36;
      STRENGTH.forEach((s, k) => {
        const y = top + k * rowH;
        const on = s.id === sel;
        g.font = `${on ? 800 : 500} ${fitSize(names[k]!, fs, on ? 800 : 500, nameW - 6)}px ${t.font}`;
        g.fillStyle = on ? t.text : t.muted;
        g.textAlign = 'right';
        g.textBaseline = 'middle';
        g.fillText(names[k]!, bx - 6, y + rowH / 2);
        g.fillStyle = on ? t.series[0]! : withAlpha(t.series[0]!, 0.3);
        const w = (s.pKa / 5) * bw;
        g.fillRect(bx, y + rowH * 0.2, w, rowH * 0.6);
        g.font = `${on ? 800 : 500} ${fs}px ${t.font}`;
        g.fillStyle = on ? t.text : t.muted;
        g.textAlign = 'left';
        g.fillText(fmt(s.pKa, 2), bx + w + 4, y + rowH / 2);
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
          drawFrame(task.show, 'voll', { x: pad, y, w: W - 2 * pad, h: 110 }, { max: 30 });
          y += 118;
        } else drawFrame(task.show, 'voll', { x: W - pad - showW, y: pad + 20, w: showW, h: Math.min(200, H * 0.45) }, { max: 40 });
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
      if (m === 'reihe') {
        const a = acid(nSel());
        ctx.readout('name', a.name[lang()]);
        ctx.readout('val', `${tx('Sdt.', 'b.p.')} ${fmt(a.bp, 1)} °C`);
      } else if (m === 'staerke') {
        const s = strengthById(p.sr);
        ctx.readout('name', s.name[lang()]);
        ctx.readout('val', `pH ${fmt(acidPH(s.pKa, conc()), 2)}`);
      } else {
        ctx.readout('name', null);
        ctx.readout('val', null);
      }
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
        const m = mode();
        surface.canvas.setAttribute('aria-label', ctx.t(m === 'reihe' ? 'canvasSeries' : m === 'staerke' ? 'canvasStrength' : 'canvasQuiz'));
        updateReadouts();
      },
      action(id) {
        if (id === 'longer') {
          ctx.set({ n: nSel() >= N_MAX ? 1 : nSel() + 1 });
          return;
        }
        if (id === 'nextAcid') {
          const k = STRENGTH.findIndex((s) => s.id === strengthById(p.sr).id);
          ctx.set({ sr: STRENGTH[(k + 1) % STRENGTH.length]!.id });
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
        if (m === 'staerke') return drawStrength(W, H);
        drawSeries(W, H);
      },
      destroy: () => surface.destroy(),
    };
  },
});
