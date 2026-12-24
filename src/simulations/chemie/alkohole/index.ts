import { defineSimulation, drawCard, drawImageFit, roundRect, Surface, TaskSheet, withAlpha, wrapLines } from '../../../sim-core';
import { buildMolecule, drawLabBench, drawModelStage, drawMolecule, drawTestTube, drawTubeRack, drawValueRows, fitMolecule, liquidColor, mixColor, ModelView, moleculeLayout, RACK_ASPECT, readAtomColors, type AtomColors, type ChemTheme, type Model3DStyle, type Molecule, type MoleculeStyle } from '../../../sim-core/chem';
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
  // Flasche Ethanol (Runde 20); Labortisch und Reagenzglasständer für den Mischversuch
  images: {
    ethanol: 'ethanol.webp',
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
    const sheet = new TaskSheet(ctx, surface, (i) => ctx.set({ qa: String(i + 1) }));
    surface.autoZoom(720, 460);
    const view = new ModelView(surface);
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

    /** Drehbares Modell; die OH-Gruppen leuchten blau, die Kohlenstoffkette orange */
    function drawModel(fr: Frame, style: Model3DStyle, box: Box): void {
      const t = th();
      view.draw(surface.g, {
        key: fr.id,
        build: () => toMolecule(fr, false),
        style,
        box,
        colors,
        theme: t,
        glow: (m) => {
          const o = m.atoms.flatMap((a, i) => (a.el === 'O' ? [i] : []));
          const oh = m.bonds.flatMap((b) => (o.includes(b.a) && m.atoms[b.b]!.el === 'H' ? [b.b] : o.includes(b.b) && m.atoms[b.a]!.el === 'H' ? [b.a] : []));
          return [
            { atoms: m.atoms.flatMap((a, i) => (a.el === 'C' ? [i] : [])), color: t.series[3]!, strength: t.dark ? 0.75 : 0.45 },
            { atoms: [...o, ...oh], color: t.series[0]! },
          ];
        },
      });
    }

    // Auf dem Foto des Labortisches: helle, durchsichtig wirkende Flüssigkeiten in beiden Farbschemas
    const water = () => mixColor(liquidColor(th()), '#ffffff', 0.35);
    const organic = () => mixColor('#ffffff', th().series[3]!, 0.4);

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

    function drawSeries(W: number, H: number): void {
      const t = th();
      const g = surface.g;
      const narrow = W < 600;
      const pad = narrow ? 8 : 12;
      const gap = narrow ? 8 : 12;
      const n = Math.round(p.n);
      const a = SERIES[n - 1]!;
      const pa = partnerAlkane(n);
      const fr = alkanolFrame(n);
      const sty = p.sty as Sty;
      const full = W - 2 * pad;
      const hero: Box = { x: pad, y: pad, w: narrow ? full : full * 0.66 - gap / 2, h: narrow ? H * 0.31 : H * 0.53 };
      drawModelStage(g, hero, t, t.series[0]!);
      const name = alkanolName(n)[lang()];
      const nameSize = narrow ? 20 : 27;
      text(name, hero.x + 16, hero.y + nameSize + 6, { size: nameSize, weight: 800, color: t.series[0] });
      text(formulaPlain(n), hero.x + 16, hero.y + nameSize + (narrow ? 23 : 30), { size: narrow ? 13 : 15, weight: 700 });
      const img = n === 2 ? image('ethanol') : null;
      const picW = img ? (narrow ? 78 : 118) : 0;
      if (img) {
        const h = narrow ? 78 : 118;
        drawImageFit(g, img, { x: hero.x + hero.w - picW - 10, y: hero.y + 12, w: picW, h });
        text(narrow ? name : tx('Flasche Ethanol', 'bottle of ethanol'), hero.x + hero.w - 10 - picW / 2, hero.y + h + 27, { size: 12, weight: 600, color: t.muted, align: 'center' });
      }
      const y0 = hero.y + nameSize + (narrow ? 28 : 36);
      const free: Box = { x: hero.x + 12, y: y0, w: hero.w - 24 - (picW ? picW + 14 : 0), h: hero.y + hero.h - y0 - 28 };
      if (n > 3 && !narrow) {
        // Lange Ketten nutzen auch die Höhe neben dem Namen nicht: volle Breite unter der Überschrift
        free.y -= 10;
        free.h += 10;
      }
      if (is3D(sty)) drawModel(fr, style3D(sty), free);
      else if (n <= (narrow ? 5 : 3)) {
        drawModel(fr, 'ballstick', { ...free, w: free.w * 0.56 });
        drawFrame(fr, sty, { x: free.x + free.w * 0.58, y: free.y, w: free.w * 0.42, h: free.h }, true, 46);
      } else {
        const fh = sty === 'voll' ? free.h * (narrow ? 0.52 : 0.42) : free.h * 0.3;
        drawModel(fr, 'ballstick', { ...free, h: free.h - fh });
        drawFrame(fr, sty, { x: free.x, y: free.y + free.h - fh, w: free.w, h: fh }, true, 40);
      }
      const end = drawKeyDots(hero.x + 16, hero.y + hero.h - 12, [
        [t.series[0]!, tx('OH: hydrophil', 'OH: hydrophilic')],
        [t.series[3]!, tx('Kette: hydrophob', 'chain: hydrophobic')],
      ]);
      if (end + 105 < hero.x + hero.w) view.hint(g, lang(), hero.x + hero.w - 14, hero.y + hero.h - 12, 'right', t);

      const test: Box = narrow ? { x: pad, y: hero.y + hero.h + gap, w: full, h: H * 0.16 } : { x: hero.x + hero.w + gap, y: pad, w: full - hero.w - gap, h: hero.h };
      const mixText = (ok: boolean): string => (ok ? tx('mischt sich', 'mixes') : tx('zwei Schichten', 'two layers'));
      const inWater = miscible(a);
      const inHeptane = n >= 2;
      drawMixTest(test, tx(`${name} gemischt mit`, `${name} mixed with`), [
        { hole: 0, name: tx('Wasser', 'water'), result: mixText(inWater), mixed: inWater, lower: inWater ? mixColor(water(), organic(), 0.25) : water(), upper: organic() },
        { hole: 2, name: tx('Heptan', 'heptane'), result: mixText(inHeptane), mixed: inHeptane, lower: organic(), upper: water() },
      ]);

      const c = (k: number) => (k === 1 ? '' : `${k} `);
      const q2 = combustion(n);
      const rows: [string, string][] = [
        [tx('Molare Masse', 'Molar mass'), `${fmt(molarMass(n), 2)} g/mol`],
        [tx('Siedetemperatur', 'Boiling point'), `${fmt(a.bp, 1)} °C`],
        [`${pa.name[lang()]} (${fmt(pa.M, 0)} g/mol)`, `${fmt(pa.bp, 1)} °C`],
        [tx('Löslichkeit in Wasser', 'Solubility in water'), solText(a.sol)],
      ];
      const fs = narrow ? 13 : 14;
      const step = narrow ? 19 : 24;
      const inner = narrow ? 14 : 18;
      const top = narrow ? test.y + test.h + gap : hero.y + hero.h + gap;
      const card: Box = { x: pad, y: top, w: narrow ? full : full * 0.46, h: narrow ? rows.length * step + 54 : H - pad - top };
      drawCard(g, card, t, t.series[0]!);
      const block = (rows.length + 1) * step + 20;
      let y = drawRows(card.x + inner, card.y + (card.h - block) / 2 + fs, card.w - 2 * inner, rows, fs, step);
      text(tx('Vollständige Verbrennung', 'Complete combustion'), card.x + inner, y + step, { size: fs - 0.5, weight: 500, color: t.muted });
      y += step + 19;
      const eq = `${c(q2.alc)}${formulaPlain(n)} + ${c(q2.o2)}O₂ → ${c(q2.co2)}CO₂ + ${c(q2.h2o)}H₂O`;
      text(eq, card.x + inner, y, { size: fitSize(eq, fs, 700, card.w - 2 * inner), weight: 700 });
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
      const pad = narrow ? 8 : 12;
      const gap = narrow ? 8 : 12;
      const s = set();
      const idx = isoIndex();
      const fr = s.list[idx - 1]!;
      const sty = p.ist as Sty;
      const leftW = narrow ? W - 2 * pad : W * 0.62 - pad;
      const hero: Box = { x: pad, y: pad, w: leftW, h: narrow ? H * 0.34 : H * 0.53 };
      drawModelStage(g, hero, t, t.series[0]!);
      const name = fr.name[lang()] + (fr.trivial ? ` (${fr.trivial[lang()]})` : '');
      const nameSize = narrow ? 20 : 26;
      text(name, hero.x + 16, hero.y + nameSize + 6, { size: fitSize(name, nameSize, 800, leftW - 32), weight: 800, color: t.series[0] });
      text(`${s.name[lang()]} · ${idx} ${tx('von', 'of')} ${s.list.length}`, hero.x + 16, hero.y + nameSize + (narrow ? 23 : 28), { size: narrow ? 13 : 14, weight: 600, color: t.muted });
      const y0 = hero.y + nameSize + (narrow ? 28 : 34);
      const free: Box = { x: hero.x + 10, y: y0, w: hero.w - 20, h: hero.y + hero.h - y0 - 18 };
      if (is3D(sty)) drawModel(fr, style3D(sty), free);
      else {
        drawFrame(fr, sty, { x: free.x + 4, y: free.y + 12, w: free.w * 0.46 - 8, h: free.h - 16 }, true, 56);
        drawModel(fr, 'ballstick', { x: free.x + free.w * 0.47, y: free.y, w: free.w * 0.53, h: free.h });
      }
      view.hint(g, lang(), hero.x + hero.w - 14, hero.y + hero.h - 10, 'right', t);

      const fs = narrow ? 13 : 14;
      const inner = narrow ? 14 : 18;
      const ohs = frameGeometry(fr).atoms.filter((a) => a.el === 'O').length;
      const rows: [string, string][] = [
        [tx('Art', 'Type'), fr.cls ? CLASS_NAME[fr.cls][lang()] : ohs === 2 ? tx('zweiwertiger Alkohol (Diol)', 'dihydric alcohol (diol)') : tx('dreiwertiger Alkohol (Triol)', 'trihydric alcohol (triol)')],
        [tx('Siedetemperatur', 'Boiling point'), `${fmt(fr.bp, 1)} °C`],
        [tx('Löslichkeit in Wasser', 'Solubility in water'), solText(fr.sol)],
      ];
      const note =
        s.id === 'butanole'
          ? tx('Primär, sekundär, tertiär: An wie viele C-Atome ist das C-Atom mit der OH-Gruppe gebunden? Je kugeliger das Molekül, desto niedriger die Siedetemperatur.', 'Primary, secondary, tertiary: how many carbon atoms is the carbon with the OH group bonded to? The more spherical the molecule, the lower the boiling point.')
          : tx('Mehr OH-Gruppen bedeuten mehr Wasserstoffbrücken: höhere Siedetemperatur, zähflüssiger, süßlicher Geschmack (Glycerin).', 'More OH groups mean more hydrogen bonds: higher boiling point, more viscous, sweetish taste (glycerol).');
      g.save();
      g.font = `500 ${fs}px ${t.font}`;
      const lines = wrapLines(note, leftW - 2 * inner, (v) => g.measureText(v).width);
      g.restore();
      const step = narrow ? 20 : 24;
      const lh = fs * 1.42;
      const need = rows.length * step + 10 + lines.length * lh + 20;
      const card: Box = { x: pad, y: hero.y + hero.h + gap, w: leftW, h: narrow ? need : H - pad - hero.y - hero.h - gap };
      drawCard(g, card, t, t.series[0]!);
      const y = drawRows(card.x + inner, card.y + (card.h - need) / 2 + 10 + fs, leftW - 2 * inner, rows, fs, step);
      lines.forEach((l, i) => text(l, card.x + inner, y + 10 + lh * (i + 1), { size: fs, weight: 500 }));
      const chart: Box = narrow ? { x: pad, y: card.y + card.h + gap, w: W - 2 * pad, h: H - pad - card.y - card.h - gap } : { x: pad + leftW + gap, y: pad, w: W - 2 * pad - leftW - gap, h: H - 2 * pad };
      drawCard(g, chart, t);
      drawValueRows(g, { x: chart.x + inner, y: chart.y + 12, w: chart.w - 2 * inner, h: chart.h - 22 }, {
        theme: t,
        title: tx('Siedetemperatur in °C', 'Boiling point in °C'),
        rows: s.list.map((x) => ({ name: (x.trivial ?? x.name)[lang()], value: x.bp, picture: (box) => void drawFrame(x, 'skelett', box, false, 26) })),
        selected: idx - 1,
        format: (v) => fmt(v, 1),
      });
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
        unit: task.unit,
        answer: p.qa,
        badInput,
        verdict,
        tries,
        solution: task.solution[lang()],
        score,
        figure: task.show
          ? (r) => {
              drawFrame(task.show!, 'voll', r, false, 40);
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
        if (mode() !== 'ueben') sheet.leave();
        view.area = null;
        const m = mode();
        if (m === 'ueben') return drawQuiz(W, H);
        if (m === 'isomere') return drawIsomers(W, H);
        drawSeries(W, H);
      },
      destroy: () => surface.destroy(),
    };
  },
});
