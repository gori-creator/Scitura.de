import { defineSimulation, drawCard, drawImageFit, roundRect, subText, Surface, TaskSheet, withAlpha, wrapLines } from '../../../sim-core';
import { buildMolecule, drawLabBench, drawModelStage, drawMolecule, drawTestTube, drawTubeRack, drawValueRows, fitMolecule, liquidColor, mixColor, ModelView, moleculeLayout, RACK_ASPECT, readAtomColors, readIndicatorColors, type AtomColors, type ChemTheme, type Model3DStyle, type Molecule, type MoleculeStyle } from '../../../sim-core/chem';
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
    // Labortisch und Reagenzglasständer für den Mischversuch
    bench: 'labortisch.webp',
    rack: 'staender.webp',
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
    const sheet = new TaskSheet(ctx, surface, (i) => ctx.set({ qa: String(i + 1) }));
    surface.autoZoom(720, 460);
    const view = new ModelView(surface);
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

    function text(t: string, x: number, y: number, o: { color?: string; size?: number; weight?: number; align?: CanvasTextAlign; base?: CanvasTextBaseline } = {}): void {
      // „pK_S“ als echter Index (K mit tiefgestelltem S)
      if (t.includes('_')) {
        subText(surface.g, t, x, y, { size: Math.max(11, o.size ?? 12), family: th().font, weight: o.weight ?? 600, color: o.color ?? th().text, align: o.align ?? 'left', baseline: o.base ?? 'alphabetic' });
        return;
      }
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

    type Img = (CanvasImageSource & { width: number; height: number }) | null;
    interface Box {
      x: number;
      y: number;
      w: number;
      h: number;
    }
    const image = (key: string): Img => ctx.images.get(key) as Img;
    const is3D = (sty: Sty): boolean => sty === 'kugel' || sty === 'kalotte';
    const style3D = (sty: Sty): Model3DStyle => (sty === 'kalotte' ? 'spacefill' : 'ballstick');

    /** Drehbares Modell; die Carboxygruppe leuchtet */
    const modelOptions = (key: string, f: Frame, style: Model3DStyle, box: Box, max?: number) => ({ key, build: () => toMolecule(f, 'kugel'), style, box, max });
    function drawModel(key: string, f: Frame, style: Model3DStyle, box: Box, max?: number): void {
      view.draw(surface.g, {
        ...modelOptions(key, f, style, box, max),
        colors,
        theme: th(),
        glow: (m) => {
          const o = m.atoms.flatMap((a, i) => (a.el === 'O' ? [i] : []));
          const near = m.bonds.flatMap((b) => (o.includes(b.a) ? [b.b] : o.includes(b.b) ? [b.a] : []));
          return [{ atoms: [...new Set([...o, ...near])], color: th().series[0]! }];
        },
      });
    }

    /** H₂O und H₃O⁺ für die Protolysegleichung */
    const SMALL = {
      h2o: buildMolecule({ id: 'h2o', name: L('Wasser', 'water'), formula: 'H₂O', atoms: [['O', 0, 0, { hAngles: [38, 142] }]], bonds: [] }),
      h3o: buildMolecule({ id: 'h3o', name: L('Oxonium-Ion', 'oxonium ion'), formula: 'H₃O⁺', atoms: [['O', 0, 0, { hAngles: [-30, 90, 210], charge: 1 }]], bonds: [] }),
    };
    function drawSmall(id: 'h2o' | 'h3o', box: Box, max: number): void {
      view.draw(surface.g, { key: id, build: () => SMALL[id], style: 'ballstick', box, max, colors, theme: th() });
    }

    // Auf dem Foto des Labortisches: helle, durchsichtig wirkende Flüssigkeiten in beiden Farbschemas
    const water = () => mixColor(liquidColor(th()), '#ffffff', 0.35);
    const organic = () => '#ecdca0';

    /** Mischversuch auf dem Labortisch: Gläser im Ständer (Loch 0–2), daneben oder darunter das Ergebnis */
    function drawMixTest(r: Box, title: string, tubes: { hole: number; name: string; result: string; mixed: boolean; lower: string; upper: string }[]): void {
      const g = surface.g;
      const t = th();
      const row = r.w > r.h * 1.7;
      drawCard(g, r, t);
      const scene = row ? { x: r.x + 1, y: r.y + 1, w: r.w * 0.42, h: r.h - 2 } : { x: r.x + 1, y: r.y + 1, w: r.w - 2, h: r.h - 46 - tubes.length * 21 };
      g.save();
      roundRect(g, r.x + 1, r.y + 1, r.w - 2, r.h - 2, 12);
      g.clip();
      g.beginPath();
      g.rect(scene.x, scene.y, scene.w, scene.h);
      g.clip();
      drawLabBench(g, { ...scene, top: scene.y + scene.h * 0.7, theme: t, image: image('bench') });
      const bottom = scene.y + scene.h * 0.95;
      const rackW = Math.min((bottom - scene.y - 8) / (RACK_ASPECT + 0.06), scene.w * 0.86);
      drawTubeRack(g, {
        x: scene.x + (scene.w - rackW) / 2,
        bottom,
        w: rackW,
        theme: t,
        image: image('rack'),
        tube: (i, s) => {
          const q = tubes.find((u) => u.hole === i);
          if (!q) return;
          const base = { x: s.x, y: s.bottom, h: Math.min(s.h, s.bottom - scene.y - 6), w: s.w, theme: t };
          if (q.mixed) drawTestTube(g, { ...base, level: 0.6, liquid: q.lower });
          else drawTestTube(g, { ...base, level: 0.32, liquid: q.lower, upper: { level: 0.28, color: q.upper } });
        },
      });
      g.restore();
      const x = row ? scene.x + scene.w + 14 : r.x + 14;
      const w = r.x + r.w - x - 14;
      const y0 = row ? r.y + (r.h - 24 - tubes.length * 23) / 2 + 13 : scene.y + scene.h + 23;
      text(title, x, y0, { size: fitSize(title, 14, 750, w), weight: 750 });
      tubes.forEach((q, k) => {
        const y = y0 + 23 + k * (row ? 23 : 21);
        text(q.name, x, y, { size: 13, weight: 550, color: t.muted });
        text(q.result, x + w, y, { size: fitSize(q.result, 13, 750, w - 78), weight: 750, align: 'right', color: q.mixed ? t.series[2] : t.series[3] });
      });
    }

    /** Zeilen „Größe – Wert“ in einer Karte; gibt die Grundlinie der letzten Zeile zurück */
    function drawRows(x: number, y: number, w: number, rows: [string, string][], fs: number, step: number): number {
      const keyW = w * 0.5;
      for (const [k, v] of rows) {
        text(k, x, y, { size: fitSize(k, fs - 0.5, 500, keyW - 6), weight: 500, color: th().muted });
        text(v, x + keyW, y, { size: fitSize(v, fs, 700, w - keyW), weight: 700 });
        y += step;
      }
      return y - step;
    }

    /** Farbpunkte mit Beschriftung nebeneinander; gibt den rechten Rand zurück */
    function drawKeyDots(x: number, y: number, items: [string, string][]): number {
      const g = surface.g;
      for (const [color, label] of items) {
        g.save();
        g.fillStyle = color;
        g.beginPath();
        g.arc(x + 5, y - 4, 5, 0, Math.PI * 2);
        g.fill();
        g.font = `650 12.5px ${th().font}`;
        const w = g.measureText(label).width;
        g.restore();
        text(label, x + 15, y, { size: 12.5, weight: 650 });
        x += w + 29;
      }
      return x;
    }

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
      const g = surface.g;
      const narrow = W < 600;
      const pad = narrow ? 8 : 12;
      const gap = narrow ? 8 : 12;
      const n = nSel();
      const a = acid(n);
      const fr = acidFrame(n);
      const sty = p.sty as Sty;
      const full = W - 2 * pad;
      const hero: Box = { x: pad, y: pad, w: narrow ? full : full * 0.7 - gap / 2, h: narrow ? H * 0.29 : H * 0.5 };
      drawModelStage(g, hero, t, t.series[0]!);
      const pic = SERIES_PHOTO[n];
      const img = pic ? image(pic.key) : null;
      const picW = pic && img ? (narrow ? 76 : 128) : 0;
      const title = a.trivial ? `${a.name[lang()]} (${a.trivial[lang()]})` : a.name[lang()];
      const nameSize = narrow ? 20 : 25;
      text(title, hero.x + 16, hero.y + nameSize + 6, { size: fitSize(title, nameSize, 800, hero.w - 30 - (picW ? picW + 14 : 0)), weight: 800, color: t.series[0] });
      text(formula(n), hero.x + 16, hero.y + nameSize + (narrow ? 23 : 30), { size: narrow ? 13 : 15, weight: 700 });
      if (pic && img) {
        const h = narrow ? 70 : 112;
        drawImageFit(g, img, { x: hero.x + hero.w - picW - 12, y: hero.y + 10, w: picW, h });
        text(pic.cap[lang()], hero.x + hero.w - 12 - picW / 2, hero.y + h + 26, { size: 12.5, weight: 600, color: t.muted, align: 'center' });
      }
      const y0 = hero.y + nameSize + (narrow ? 28 : 32);
      const free: Box = { x: hero.x + 12, y: y0, w: hero.w - 24 - (picW ? picW + 8 : 0), h: hero.y + hero.h - y0 - 26 };
      if (is3D(sty)) drawModel(`s${n}`, fr, style3D(sty), free);
      else if (n <= (narrow && !picW ? 5 : 3)) {
        drawModel(`s${n}`, fr, 'ballstick', { ...free, w: free.w * 0.54 });
        drawFrame(fr, sty, { x: free.x + free.w * 0.56, y: free.y, w: free.w * 0.44, h: free.h }, { max: 46 });
      } else {
        const fh = sty === 'voll' ? free.h * (narrow ? 0.52 : 0.46) : free.h * 0.32;
        drawModel(`s${n}`, fr, 'ballstick', { ...free, h: free.h - fh });
        // Formel darf unter dem Foto die volle Breite nutzen
        drawFrame(fr, sty, { x: free.x, y: free.y + free.h - fh, w: free.w, h: fh }, { max: 40 });
      }
      drawKeyDots(hero.x + 16, hero.y + hero.h - 11, [[t.series[0]!, tx('Carboxygruppe', 'carboxy group')]]);
      view.hint(g, lang(), hero.x + hero.w - 14, hero.y + hero.h - 11, 'right', t);

      const mix = miscible(a);
      // endliche Löslichkeit (Pentansäure, 40 g/L) ist nicht „beliebig mischbar“
      const result = mix ? (Number.isFinite(a.sol) ? tx('begrenzt löslich', 'partly soluble') : tx('mischt sich', 'mixes')) : tx('zwei Schichten', 'two layers');
      const test: Box = narrow ? { x: pad, y: hero.y + hero.h + gap, w: full, h: H * 0.14 } : { x: hero.x + hero.w + gap, y: pad, w: full - hero.w - gap, h: hero.h };
      drawMixTest(test, tx('Gemischt mit', 'Mixed with'), [{ hole: 1, name: tx('Wasser', 'water'), result, mixed: mix, lower: mix ? mixColor(water(), organic(), 0.2) : water(), upper: organic() }]);

      const rows: [string, string][] = [
        [tx('Molare Masse', 'Molar mass'), `${fmt(molarMass(n), 2)} g/mol`],
        [tx('Siedetemperatur', 'Boiling point'), `${fmt(a.bp, 1)} °C`],
        [tx('Schmelztemperatur', 'Melting point'), `${fmt(a.mp, 1)} °C (${a.mp > 20 ? tx('bei 20 °C fest', 'solid at 20 °C') : tx('bei 20 °C flüssig', 'liquid at 20 °C')})`],
        [tx('Löslichkeit in Wasser', 'Solubility in water'), solText(a.sol)],
        [tx('pK_S-Wert', 'pK_a'), fmt(a.pKa, 2)],
      ];
      const fs = 13;
      const step = narrow ? 18.5 : 21;
      const inner = narrow ? 14 : 18;
      const top = narrow ? test.y + test.h + gap : hero.y + hero.h + gap;
      const cardW = narrow ? full : full * 0.5;
      g.save();
      g.font = `500 ${fs}px ${t.font}`;
      const lines = wrapLines(a.info[lang()], cardW - 2 * inner, (v) => g.measureText(v).width);
      g.restore();
      const need = rows.length * step + lines.length * 17.5 + 26;
      const card: Box = { x: pad, y: top, w: cardW, h: narrow ? need : H - pad - top };
      drawCard(g, card, t, t.series[0]!);
      const y = drawRows(card.x + inner, card.y + (card.h - need) / 2 + 10 + fs, card.w - 2 * inner, rows, fs, step);
      lines.forEach((l, i) => text(l, card.x + inner, y + 6 + 17.5 * (i + 1), { size: fs, weight: 500 }));
      const chart: Box = narrow ? { x: pad, y: card.y + card.h + gap, w: full, h: H - pad - card.y - card.h - gap } : { x: card.x + card.w + gap, y: top, w: full - card.w - gap, h: card.h };
      drawCard(g, chart, t);
      drawChart({ x: chart.x + inner, y: chart.y + 9, w: chart.w - 2 * inner, h: chart.h - 28 }, n);
    }

    function drawChart(r0: { x: number; y: number; w: number; h: number }, n: number): void {
      let r = r0;
      const g = surface.g;
      const t = th();
      const fs = 12;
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
      const pad = narrow ? 8 : 12;
      const gap = narrow ? 8 : 12;
      const inner = narrow ? 14 : 18;
      const full = W - 2 * pad;
      const s = strengthById(p.sr);
      const c = conc();
      const pH = acidPH(s.pKa, c);
      const alpha = protolysis(s.pKa, pH);
      // Gleichung mit Modellen und Strukturformeln
      const hero: Box = { x: pad, y: pad, w: full, h: narrow ? H * 0.44 : H * 0.44 };
      drawModelStage(g, hero, t, t.series[0]!);
      const head = tx('Protolyse in Wasser', 'Protolysis in water');
      text(head, hero.x + inner, hero.y + (narrow ? 22 : 27), { size: narrow ? 14 : 16, weight: 750 });
      const acidF = s.frame();
      const anionF = s.anion();
      const sign = (v: string, x: number, y: number, size: number): void => text(v, x, y, { size, weight: 700, align: 'center', base: 'middle' });
      const labels = { h2o: 'H₂O', h3o: 'H₃O⁺' } as const;
      if (narrow) {
        const y1 = hero.y + 30;
        const h2 = (hero.h - 30 - 30) / 2;
        const mW = full * 0.36;
        const fW = full * 0.38;
        const bond = Math.min(view.fit(modelOptions(`a${s.id}`, acidF, 'ballstick', { x: 0, y: 0, w: mW, h: h2 }, 50)), view.fit(modelOptions(`b${s.id}`, anionF, 'ballstick', { x: 0, y: 0, w: mW, h: h2 }, 50)));
        [
          { y: y1, key: `a${s.id}`, f: acidF, small: 'h2o' as const },
          { y: y1 + h2 + 24, key: `b${s.id}`, f: anionF, small: 'h3o' as const },
        ].forEach((r) => {
          drawModel(r.key, r.f, 'ballstick', { x: hero.x + 6, y: r.y, w: mW, h: h2 }, bond);
          drawFrame(r.f, 'voll', { x: hero.x + 8 + mW, y: r.y, w: fW - 6, h: h2 }, { max: 46 });
          const sx = hero.x + 8 + mW + fW;
          sign('+', sx + 4, r.y + h2 / 2, 18);
          const box = { x: sx + 14, y: r.y + h2 / 2 - 34, w: hero.x + hero.w - sx - 20, h: 52 };
          drawSmall(r.small, box, bond);
          text(labels[r.small], box.x + box.w / 2, r.y + h2 / 2 + 34, { size: 13, weight: 700, align: 'center' });
        });
        sign('⇌', hero.x + hero.w / 2, y1 + h2 + 12, 22);
      } else {
        const y1 = hero.y + 34;
        const h = hero.h - 34 - 12;
        const mH = h * 0.52;
        const bw = (full - 24 - 2 * 118 - 46) / 2;
        const bond = Math.min(view.fit(modelOptions(`a${s.id}`, acidF, 'ballstick', { x: 0, y: 0, w: bw, h: mH }, 56)), view.fit(modelOptions(`b${s.id}`, anionF, 'ballstick', { x: 0, y: 0, w: bw, h: mH }, 56)));
        [
          { x: hero.x + 12, key: `a${s.id}`, f: acidF, small: 'h2o' as const },
          { x: hero.x + 12 + bw + 118 + 46, key: `b${s.id}`, f: anionF, small: 'h3o' as const },
        ].forEach((r) => {
          drawModel(r.key, r.f, 'ballstick', { x: r.x, y: y1, w: bw, h: mH }, bond);
          drawFrame(r.f, 'voll', { x: r.x, y: y1 + mH, w: bw, h: h - mH }, { max: 40 });
          sign('+', r.x + bw + 12, y1 + mH / 2, 24);
          drawSmall(r.small, { x: r.x + bw + 26, y: y1, w: 88, h: mH }, bond);
          text(labels[r.small], r.x + bw + 70, y1 + mH + (h - mH) / 2 + 5, { size: 16, weight: 700, align: 'center' });
        });
        sign('⇌', hero.x + 12 + bw + 118 + 23, y1 + mH / 2, 32);
      }
      view.area = hero;
      view.hint(g, lang(), hero.x + hero.w - 14, hero.y + (narrow ? 22 : 27), 'right', t);

      // Kennzahlen und pH-Skala
      const top = hero.y + hero.h + gap;
      const fs = narrow ? 13 : 13.5;
      const step = narrow ? 19 : 20;
      const colW = narrow ? full : full * 0.55;
      const note = s.id.startsWith('cl')
        ? tx('Chlor zieht Elektronen von der Carboxygruppe ab. Das Proton löst sich leichter, das Anion ist stabiler: Jedes weitere Cl-Atom macht die Säure stärker.', 'Chlorine draws electrons away from the carboxy group. The proton is released more easily and the anion is more stable: each additional Cl atom makes the acid stronger.')
        : tx('Im Anion verteilt sich die negative Ladung auf beide O-Atome. Trotzdem gibt nur ein kleiner Teil der Moleküle das Proton ab: Carbonsäuren sind schwache Säuren.', 'In the anion the negative charge is spread over both O atoms. Still, only a small fraction of the molecules releases the proton: carboxylic acids are weak acids.');
      const rows: [string, string][] = [
        [tx('pK_S-Wert', 'pK_a'), fmt(s.pKa, 2)],
        [tx('Konzentration', 'Concentration'), `${ctx.fmt.num(c, c < 0.01 ? 3 : c < 0.1 ? 2 : 1)} mol/L`],
        [tx('pH-Wert der Lösung', 'pH of the solution'), fmt(pH, 2)],
        [tx('Protolysegrad α', 'Degree of protolysis α'), `${ctx.fmt.num(alpha * 100, alpha < 0.1 ? 2 : 1)} %`],
      ];
      const card: Box = { x: pad, y: top, w: colW, h: narrow ? 26 + rows.length * step + 58 : H - pad - top };
      drawCard(g, card, t, t.series[0]!);
      const name = `${s.name[lang()]} · ${s.formula}`;
      const cw = colW - 2 * inner;
      const cx = card.x + inner;
      text(name, cx, card.y + (narrow ? 23 : 28), { size: fitSize(name, narrow ? 16 : 19, 800, cw), weight: 800, color: t.series[0] });
      let y = drawRows(cx, card.y + (narrow ? 43 : 49), cw, rows, fs, step);
      y = drawPhScale({ x: cx, y: y + 20, w: cw }, pH);
      if (!narrow) {
        g.save();
        g.font = `500 12.5px ${t.font}`;
        const lines = wrapLines(note, cw, (v) => g.measureText(v).width);
        g.restore();
        lines.forEach((l, i) => text(l, cx, y + 16 + i * 16.5, { size: 12.5, weight: 500 }));
      }
      const chart: Box = narrow ? { x: pad, y: card.y + card.h + gap, w: full, h: H - pad - card.y - card.h - gap } : { x: pad + colW + gap, y: top, w: full - colW - gap, h: H - pad - top };
      drawCard(g, chart, t);
      drawValueRows(g, { x: chart.x + inner, y: chart.y + 10, w: chart.w - 2 * inner, h: chart.h - 18 }, {
        theme: t,
        title: tx('pKₛ-Werte: je kleiner, desto stärker', 'pKₐ values: the smaller, the stronger'),
        rows: STRENGTH.map((q) => ({ name: q.name[lang()], value: q.pKa })),
        selected: STRENGTH.findIndex((q) => q.id === s.id),
        format: (v) => fmt(v, 2),
      });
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
      g.font = `500 12px ${t.font}`;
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
              drawFrame(task.show!, 'voll', r, { max: 40 });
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
        if (mode() !== 'ueben') sheet.leave();
        view.area = null;
        const m = mode();
        if (m === 'ueben') return drawQuiz(W, H);
        if (m === 'staerke') return drawStrength(W, H);
        drawSeries(W, H);
      },
      destroy: () => surface.destroy(),
    };
  },
});
