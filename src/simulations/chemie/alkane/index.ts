import { defineSimulation, drawCard, drawImageFit, Surface, TaskSheet, withAlpha, wrapLines } from '../../../sim-core';
import { buildMolecule, drawModelStage, drawMolecule, drawValueRows, fitMolecule, ModelView, moleculeLayout, readAtomColors, type AtomColors, type ChemTheme, type Molecule, type Model3DStyle, type MoleculeStyle } from '../../../sim-core/chem';
import {
  alkaneName,
  checkTask,
  combustion,
  formulaPlain,
  ISOMERS,
  isomerCount,
  layout,
  makeTask,
  molarMass,
  N_MAX,
  nameSkeleton,
  parseSkeleton,
  SERIES,
  STATE_NAME,
  stateAt,
  alkylName,
  type AlkTask,
  type Pt,
  type Skeleton,
} from './model';

const L = (de: string, en: string) => ({ de, en });

type Mode = 'reihe' | 'isomere' | 'ueben';
/** Darstellung: Valenzstrichformel, Halbstrukturformel, Skelettformel, Kugel-Stab-, Kalottenmodell */
type Sty = 'voll' | 'halb' | 'skelett' | 'kugel' | 'kalotte';

const ROOM = 20;
const SUB = '₀₁₂₃₄₅₆₇₈₉';
const subs = (n: number) => String(n).replace(/\d/g, (d) => SUB[Number(d)]!);
const STY_STYLE: Record<Exclude<Sty, 'halb'>, MoleculeStyle> = { voll: 'lewis', skelett: 'skeletal', kugel: 'ballstick', kalotte: 'spacefill' };

/** Gerüst eines unverzweigten Alkans */
function chainSkeleton(n: number): Skeleton {
  return parseSkeleton('C'.repeat(n));
}

/**
 * Alkane: homologe Reihe Methan bis Decan (Formeln, Modelle, Siedetemperaturen),
 * Konstitutionsisomere C₄–C₇ mit Benennung nach IUPAC, Aufgaben.
 */
export default defineSimulation({
  id: 'alkane',
  layout: { aspect: 1.55, aspectNarrow: 0.6 },
  // Fotos: Alltagsgegenstand rechts oben auf der Bühne
  images: {
    methan: 'gasflamme.webp',
    decan: 'petroleumlampe.webp',
    propan: 'propangasflasche.webp',
    butan: 'feuerzeug.webp',
    octan: 'zapfpistole.webp',
  },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'reihe', label: L('Homologe Reihe', 'Homologous series') },
        { value: 'isomere', label: L('Isomere benennen', 'Naming isomers') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'reihe',
    },
    { key: 'n', type: 'number', label: L('Kohlenstoffatome n', 'Carbon atoms n'), min: 1, max: N_MAX, step: 1, default: 3, visibleIf: (v) => v.mode === 'reihe' },
    { key: 'c', type: 'number', label: L('Kohlenstoffatome', 'Carbon atoms'), min: 4, max: 7, step: 1, default: 5, visibleIf: (v) => v.mode === 'isomere' },
    { key: 'i', type: 'number', label: L('Isomer Nr.', 'Isomer no.'), min: 1, max: 9, step: 1, default: 1, visibleIf: (v) => v.mode === 'isomere' },
    {
      key: 'sty',
      type: 'choice',
      label: L('Darstellung', 'Representation'),
      options: [
        { value: 'voll', label: L('Strukturformel', 'Structural formula') },
        { value: 'halb', label: L('Halbstrukturformel', 'Condensed formula') },
        { value: 'skelett', label: L('Skelettformel', 'Skeletal formula') },
        { value: 'kugel', label: L('Kugel-Stab-Modell', 'Ball-and-stick model') },
        { value: 'kalotte', label: L('Kalottenmodell', 'Space-filling model') },
      ],
      default: 'voll',
      visibleIf: (v) => v.mode === 'reihe',
    },
    {
      key: 'ist',
      type: 'choice',
      label: L('Darstellung', 'Representation'),
      options: [
        { value: 'halb', label: L('Halbstrukturformel', 'Condensed formula') },
        { value: 'skelett', label: L('Skelettformel', 'Skeletal formula') },
        { value: 'kugel', label: L('Kugel-Stab-Modell', 'Ball-and-stick model') },
        { value: 'kalotte', label: L('Kalottenmodell', 'Space-filling model') },
      ],
      default: 'halb',
      visibleIf: (v) => v.mode === 'isomere',
    },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 12, placeholder: L('eine Zahl', 'a number'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  actions: [
    { id: 'longer', label: L('+ CH₂', '+ CH₂'), primary: true, visibleIf: (v) => v.mode === 'reihe' },
    { id: 'nextIso', label: L('Nächstes Isomer', 'Next isomer'), primary: true, visibleIf: (v) => v.mode === 'isomere' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'next', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'reihe'
      ? L('Verlängere die Kette um je eine CH₂-Gruppe und beobachte Formel, Siedetemperatur und Aggregatzustand bei Raumtemperatur.', 'Extend the chain by one CH₂ group at a time and watch the formula, the boiling point and the state at room temperature.')
      : v.mode === 'isomere'
        ? L('Gleiche Summenformel, andere Verknüpfung: Suche die längste Kette (farbig), nummeriere sie so, dass die Reste kleine Nummern bekommen, und setze den Namen zusammen.', 'Same molecular formula, different connections: find the longest chain (coloured), number it so the substituents get low numbers, and build the name.')
        : L('Bei Auswahlaufgaben gibst du die Nummer der richtigen Antwort ein.', 'For choice tasks, enter the number of the right answer.'),
  readouts: [
    { key: 'name', label: L('Name', 'Name') },
    { key: 'formula', label: L('Summenformel', 'Molecular formula') },
    { key: 'bp', label: L('Siedetemperatur in °C', 'Boiling point in °C') },
  ],
  presets: [
    { id: 'methan', label: L('Methan', 'Methane'), values: { mode: 'reihe', n: 1, sty: 'voll' } },
    { id: 'butan', label: L('Butan im Kugel-Stab-Modell', 'Butane as ball-and-stick model'), values: { mode: 'reihe', n: 4, sty: 'kugel' } },
    { id: 'octan', label: L('Octan als Skelettformel', 'Octane as skeletal formula'), values: { mode: 'reihe', n: 8, sty: 'skelett' } },
    { id: 'pentane', label: L('Die drei Pentane', 'The three pentanes'), values: { mode: 'isomere', c: 5, i: 3, ist: 'kalotte' } },
    { id: 'hexane', label: L('2,3-Dimethylbutan', '2,3-Dimethylbutane'), values: { mode: 'isomere', c: 6, i: 4, ist: 'halb' } },
    { id: 'ethyl', label: L('3-Ethylpentan', '3-Ethylpentane'), values: { mode: 'isomere', c: 7, i: 4, ist: 'skelett' } },
    { id: 'quiz', label: L('Üben', 'Practice'), values: { mode: 'ueben', qn: 1, qa: '' } },
  ],
  strings: {
    de: {
      canvas: 'Alkane',
      canvasSeries: 'Molekül eines Alkans, Steckbrief mit Formeln und Siedetemperatur, Säulendiagramm der Siedetemperaturen von Methan bis Decan',
      canvasIso: 'Konstitutionsisomer eines Alkans mit farbig markierter Hauptkette, Schritte der Benennung und Siedetemperaturen aller Isomere',
      canvasQuiz: 'Übungsaufgabe zu Alkanen',
    },
    en: {
      canvas: 'Alkanes',
      canvasSeries: 'Molecule of an alkane, profile with formulas and boiling point, bar chart of the boiling points from methane to decane',
      canvasIso: 'Constitutional isomer of an alkane with the main chain highlighted, naming steps and boiling points of all isomers',
      canvasQuiz: 'Practice task on alkanes',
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

    let task: AlkTask = makeTask(1);
    let verdict: boolean | null = null;
    let tries = 0;
    let badInput = false;
    let score = { right: 0, all: 0 };

    const fmt = (x: number, d: number) => ctx.fmt.fixed(x, d);
    const isoIndex = () => Math.max(1, Math.min(isomerCount(p.c), Math.round(p.i)));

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

    /** Molekül aus Gerüst und Koordinaten (H-Atome ergänzt) */
    function toMolecule(adj: Skeleton, P: Pt[], full: boolean): Molecule {
      const atoms = adj.map((nb, i) => {
        const pt = P[i]!;
        if (!full) return ['C', pt.x, pt.y] as [string, number, number];
        // Strukturformel: H-Atome rechtwinklig in die freien Richtungen
        const taken = nb.map((j) => Math.round((Math.atan2(P[j]!.y - pt.y, P[j]!.x - pt.x) * 180) / Math.PI));
        const free = [-90, 90, 180, 0].filter((d) => !taken.some((t) => Math.abs(((t - d + 540) % 360) - 180) < 30));
        return ['C', pt.x, pt.y, { hAngles: free.slice(0, 4 - nb.length) }] as [string, number, number, { hAngles: number[] }];
      });
      const bonds: [number, number][] = [];
      adj.forEach((nb, a) => nb.forEach((b) => a < b && bonds.push([a, b])));
      return buildMolecule({ id: 'alkan', name: L('Alkan', 'alkane'), formula: '', atoms, bonds });
    }

    const H_LABEL = ['CH₄', 'CH₃', 'CH₂', 'CH', 'C'];

    /**
     * Halbstrukturformel: C-Gruppen als Text (CH₃, CH₂ …) an den Gitterpunkten,
     * Striche dazwischen. Gibt die Bildschirmlage der C-Atome zurück.
     */
    function drawCondensed(adj: Skeleton, P: Pt[], box: { x: number; y: number; w: number; h: number }, o: { chain?: number[]; numbers?: boolean }): Pt[] {
      const g = surface.g;
      const t = th();
      const xs = P.map((q) => q.x);
      const ys = P.map((q) => q.y);
      const minX = Math.min(...xs);
      const maxX = Math.max(...xs);
      const minY = Math.min(...ys);
      const maxY = Math.max(...ys);
      const unit = Math.min(box.w / (maxX - minX + 1.3), box.h / (maxY - minY + 1), 78);
      const fs = Math.max(11, Math.min(unit * 0.38, 19));
      const cx = box.x + box.w / 2 - ((minX + maxX) / 2) * unit;
      const cy = box.y + box.h / 2 - ((minY + maxY) / 2) * unit;
      const S = P.map((q) => ({ x: cx + q.x * unit, y: cy + q.y * unit }));
      const chainSet = new Set(o.chain ?? []);
      g.save();
      g.font = `700 ${fs}px ${t.font}`;
      const half = adj.map((nb) => g.measureText(H_LABEL[nb.length]!).width / 2 + 3);
      const hh = fs * 0.62;
      g.lineWidth = Math.max(1.4, fs * 0.1);
      g.lineCap = 'round';
      adj.forEach((nb, a) =>
        nb.forEach((b) => {
          if (a > b) return;
          const A = S[a]!;
          const B = S[b]!;
          const dx = B.x - A.x;
          const dy = B.y - A.y;
          const len = Math.hypot(dx, dy);
          const ux = dx / len;
          const uy = dy / len;
          const cut = (i: number) => (Math.abs(ux) > Math.abs(uy) ? half[i]! / Math.abs(ux) : hh / Math.abs(uy));
          const ca = Math.min(cut(a), len * 0.45);
          const cb = Math.min(cut(b), len * 0.45);
          g.strokeStyle = chainSet.has(a) && chainSet.has(b) ? t.series[0]! : t.text;
          g.beginPath();
          g.moveTo(A.x + ux * ca, A.y + uy * ca);
          g.lineTo(B.x - ux * cb, B.y - uy * cb);
          g.stroke();
        }),
      );
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      adj.forEach((nb, a) => {
        g.fillStyle = chainSet.has(a) ? t.series[0]! : t.text;
        g.fillText(H_LABEL[nb.length]!, S[a]!.x, S[a]!.y);
      });
      g.restore();
      if (o.numbers && o.chain) {
        const chain = o.chain;
        chain.forEach((c, k) => {
          const below = adj[c]!.some((x) => !chain.includes(x) && P[x]!.y > P[c]!.y + 0.3);
          const above = adj[c]!.some((x) => !chain.includes(x) && P[x]!.y < P[c]!.y - 0.3);
          const dy = below && !above ? -1 : 1;
          const dx = below && above ? half[c]! + fs * 0.3 : 0;
          text(String(k + 1), S[c]!.x + dx, S[c]!.y + dy * fs * 1.05, { size: fs * 0.72, weight: 800, color: withAlpha(t.series[0]!, 0.85), align: 'center', base: 'middle' });
        });
      }
      return S;
    }

    /** Lokanten an die Hauptkette schreiben (auf die Seite ohne Rest) */
    function numberChain(chain: number[], S: Pt[], P: Pt[], adj: Skeleton, size: number, off: number): void {
      const t = th();
      chain.forEach((c, k) => {
        // Richtung weg von allen Nachbarn
        let vx = 0;
        let vy = 0;
        for (const nb of adj[c]!) {
          vx += P[c]!.x - P[nb]!.x;
          vy += P[c]!.y - P[nb]!.y;
        }
        let ang = Math.hypot(vx, vy) < 0.2 ? Math.PI / 2 : Math.atan2(vy, vx);
        // Kette waagerecht: lieber unter/über das Atom als in die Kette
        const nbs = adj[c]!.filter((x) => chain.includes(x));
        if (nbs.length === 2 && Math.abs(Math.sin(ang)) < 0.5) ang = Math.PI / 2;
        const free = adj[c]!.filter((x) => !chain.includes(x)).map((x) => Math.atan2(P[x]!.y - P[c]!.y, P[x]!.x - P[c]!.x));
        if (free.some((f) => Math.abs(Math.sin(f) - Math.sin(ang)) < 0.6 && Math.abs(Math.cos(f) - Math.cos(ang)) < 0.6)) ang = -ang;
        text(String(k + 1), S[c]!.x + Math.cos(ang) * off, S[c]!.y + Math.sin(ang) * off, { size, weight: 800, color: withAlpha(t.series[0]!, 0.85), align: 'center', base: 'middle' });
      });
    }

    /** Molekül im gewünschten Stil in ein Rechteck zeichnen; gibt Lage der C-Atome zurück */
    function drawStyled(adj: Skeleton, chain: number[], sty: Sty, box: { x: number; y: number; w: number; h: number }, o: { highlight?: boolean; numbers?: boolean }, max = 62): void {
      if (sty === 'halb') {
        drawCondensed(adj, layout(adj, chain, false), box, { chain: o.highlight ? chain : undefined, numbers: o.numbers });
        return;
      }
      const P = layout(adj, chain, sty !== 'voll');
      const mol = toMolecule(adj, P, sty === 'voll');
      const style = STY_STYLE[sty];
      const bond = fitMolecule(mol, style, box.w, box.h, sty === 'voll' ? 46 : max);
      const cx = box.x + box.w / 2;
      const cy = box.y + box.h / 2;
      drawMolecule(surface.g, mol, { style, cx, cy, bond, colors, theme: th(), colorLabels: false });
      if (o.highlight && sty === 'skelett') {
        // Hauptkette farbig nachzeichnen
        const pos = moleculeLayout(mol, { style, cx, cy, bond });
        const g = surface.g;
        g.save();
        g.strokeStyle = th().series[0]!;
        g.lineWidth = Math.max(2.5, bond * 0.08);
        g.lineCap = 'round';
        g.lineJoin = 'round';
        g.beginPath();
        chain.forEach((c, k) => (k === 0 ? g.moveTo(pos[c]!.x, pos[c]!.y) : g.lineTo(pos[c]!.x, pos[c]!.y)));
        g.stroke();
        g.restore();
      }
      if (o.numbers) {
        const pos = moleculeLayout(mol, { style, cx, cy, bond });
        const r = sty === 'kalotte' ? 0.95 : sty === 'kugel' ? 0.62 : 0.42;
        numberChain(chain, pos.slice(0, adj.length), P, adj, Math.max(10, Math.min(15, bond * 0.3)), bond * r);
      }
    }

    /* -------------------------------------------------------------- */
    /* Homologe Reihe                                                 */
    /* -------------------------------------------------------------- */

    function condensedText(n: number): string {
      if (n === 1) return 'CH₄';
      if (n <= 4) return ['CH₃', ...Array(n - 2).fill('CH₂'), 'CH₃'].join('–');
      return `CH₃–(CH₂)${subs(n - 2)}–CH₃`;
    }

    function equationText(n: number): string {
      const q = combustion(n);
      const c = (k: number) => (k === 1 ? '' : `${k} `);
      return `${c(q.alkane)}${formulaPlain(n)} + ${c(q.o2)}O₂ → ${c(q.co2)}CO₂ + ${c(q.h2o)}H₂O`;
    }

    /** Alltagsfoto zu Gliedern der Reihe */
    const PETROL = { key: 'octan', cap: { de: 'in Benzin', en: 'in petrol' } };
    const SERIES_PHOTO: Record<number, { key: string; cap: { de: string; en: string } }> = {
      1: { key: 'methan', cap: { de: 'in Erdgas', en: 'in natural gas' } },
      3: { key: 'propan', cap: { de: 'Propangasflasche', en: 'propane cylinder' } },
      4: { key: 'butan', cap: { de: 'Gasfeuerzeug', en: 'gas lighter' } },
      5: PETROL,
      6: PETROL,
      7: PETROL,
      8: PETROL,
      9: PETROL,
      10: { key: 'decan', cap: { de: 'in Petroleum', en: 'in paraffin oil' } },
    };

    /** Drehbares Modell in einen Bereich zeichnen; `chain` schreibt die Nummern der Hauptkette an */
    function drawModel(adj: Skeleton, chain: number[], style: Model3DStyle, box: { x: number; y: number; w: number; h: number }, numbers: boolean): void {
      const { atoms: S } = view.draw(surface.g, {
        key: adj.map((nb) => nb.join('.')).join('|'),
        build: () => toMolecule(adj, layout(adj, chain, true), false),
        style,
        box,
        colors,
        theme: th(),
        max: adj.length === 1 ? 92 : 84,
      });
      if (!numbers) return;
      chain.forEach((c, k) => {
        const s = S[c]!;
        const r = Math.max(9, Math.min(15, s.r * 0.72));
        const g = surface.g;
        g.save();
        g.fillStyle = withAlpha(th().series[0]!, 0.92);
        g.beginPath();
        g.arc(s.x, s.y, r, 0, Math.PI * 2);
        g.fill();
        g.restore();
        text(String(k + 1), s.x, s.y + 0.5, { size: Math.max(12, r * 1.15), weight: 800, color: '#ffffff', align: 'center', base: 'middle' });
      });
    }

    const is3D = (sty: Sty): sty is 'kugel' | 'kalotte' => sty === 'kugel' || sty === 'kalotte';
    const style3D = (sty: Sty): Model3DStyle => (sty === 'kalotte' ? 'spacefill' : 'ballstick');
    const turnHint = (x: number, y: number, align: CanvasTextAlign): void => view.hint(surface.g, lang(), x, y, align, th());

    function drawSeries(W: number, H: number): void {
      const t = th();
      const narrow = W < 600;
      const pad = narrow ? 8 : 12;
      const gap = narrow ? 8 : 12;
      const n = Math.round(p.n);
      const a = SERIES[n - 1]!;
      const sty = p.sty as Sty;
      const g = surface.g;
      // Bühne: Name, drehbares Modell, darunter die gewählte Formel, rechts ein Alltagsfoto
      const hero = { x: pad, y: pad, w: W - 2 * pad, h: narrow ? H * 0.41 : H * 0.54 };
      drawModelStage(g, hero, t, t.series[0]!);
      const nameSize = narrow ? 22 : 30;
      text(alkaneName(n)[lang()], hero.x + 16, hero.y + nameSize + 6, { size: nameSize, weight: 800, color: t.series[0] });
      text(formulaPlain(n), hero.x + 16, hero.y + nameSize + (narrow ? 24 : 30), { size: narrow ? 14 : 17, weight: 700 });
      const pic = SERIES_PHOTO[n];
      const img = pic ? (ctx.images.get(pic.key) as (CanvasImageSource & { width: number; height: number }) | null) : null;
      const size = narrow ? 62 : Math.min(118, hero.h * 0.42);
      if (pic && img && img.width > 0) {
        const px = hero.x + hero.w - 14 - size;
        drawImageFit(g, img, { x: px, y: hero.y + 12, w: size, h: size });
        text(pic.cap[lang()], hero.x + hero.w - 14, hero.y + 12 + size + 16, { size: 12, weight: 600, color: t.muted, align: 'right' });
      }
      const chain = Array.from({ length: n }, (_, i) => i);
      const side = narrow ? 10 : Math.max(size + 24, 130);
      const topY = hero.y + (narrow ? 50 : 14);
      // Lange Ketten brauchen weniger Höhe für die Formel: Der Platz geht an das Modell
      const formulaH = is3D(sty) ? 0 : Math.min(hero.h * (sty === 'voll' ? 0.4 : 0.3), sty === 'voll' ? ((hero.w - 20) / (n + 1.2)) * 2.9 : Infinity);
      const modelBox = { x: hero.x + side, y: topY, w: hero.w - 2 * side, h: hero.y + hero.h - topY - formulaH - (formulaH ? 24 : 10) };
      // Kleine Moleküle lassen am Handy neben Namen und Foto genug Platz, lange brauchen die ganze Breite
      if (narrow && n > 3 && pic) Object.assign(modelBox, { y: topY + 22, h: modelBox.h - 18 });
      // Kurze Ketten: Modell groß in der Mitte, Formel rechts daneben
      const beside = !narrow && n <= 4 && formulaH > 0;
      if (beside) {
        const fw = hero.w * 0.25;
        const right = hero.x + hero.w - size - 34;
        drawModel(chainSkeleton(n), chain, 'ballstick', { x: hero.x + 110, y: hero.y + 12, w: right - fw - hero.x - 126, h: hero.h - 24 }, false);
        drawStyled(chainSkeleton(n), chain, sty, { x: right - fw, y: hero.y + 12, w: fw, h: hero.h - 24 }, {});
      } else if (narrow && n <= 3 && formulaH) {
        // Handy: Modell links, Formel rechts unter dem Foto
        const cut = hero.x + hero.w * 0.55;
        drawModel(chainSkeleton(n), chain, 'ballstick', { x: hero.x + 8, y: hero.y + 58, w: cut - hero.x - 8, h: hero.h - 82 }, false);
        drawStyled(chainSkeleton(n), chain, sty, { x: cut + 6, y: hero.y + 102, w: hero.x + hero.w - cut - 16, h: hero.h - 124 }, {});
      } else drawModel(chainSkeleton(n), chain, style3D(sty), modelBox, false);
      if (formulaH && !beside && !(narrow && n <= 3)) drawStyled(chainSkeleton(n), chain, sty, { x: hero.x + (narrow ? 10 : 24), y: hero.y + hero.h - formulaH - 22, w: hero.w - (narrow ? 20 : 48), h: formulaH }, {});
      turnHint(hero.x + 16, hero.y + hero.h - 12, 'left');

      // Steckbrief
      const below = hero.y + hero.h + gap;
      const fs = narrow ? 12.5 : 14;
      const lh = fs * (narrow ? 1.44 : 1.56);
      const eq = equationText(n);
      const rows: [string, string][] = [
        [tx('Halbstrukturformel', 'Condensed formula'), condensedText(n)],
        [tx('Molare Masse', 'Molar mass'), `${fmt(molarMass(n), 2)} g/mol`],
        [tx('Schmelztemperatur', 'Melting point'), `${fmt(a.mp, 1)} °C`],
        [tx('Siedetemperatur', 'Boiling point'), `${fmt(a.bp, 1)} °C`],
        [tx('Bei 20 °C', 'At 20 °C'), STATE_NAME[stateAt(ROOM, a)][lang()]],
      ];
      const inner = narrow ? 12 : 18;
      const full = H - below - pad;
      const card = { x: pad, y: below, w: narrow ? W - 2 * pad : Math.min(390, W * 0.45), h: narrow ? 8 + lh * 7.4 : full };
      drawCard(g, card, t, t.series[0]!);
      const step = narrow ? lh : Math.min(lh * 1.25, (card.h - 22) / 7);
      let y = card.y + (narrow ? 8 : 12) + step * 0.72;
      const keyW = narrow ? (card.w - 2 * inner) * 0.45 : 156;
      for (const [k, v] of rows) {
        text(k, card.x + inner, y, { size: fs - 0.5, weight: 500, color: t.muted });
        text(v, card.x + inner + keyW, y, { size: fitSize(v, fs, 700, card.w - 2 * inner - keyW), weight: 700 });
        y += step;
      }
      text(tx('Vollständige Verbrennung', 'Complete combustion'), card.x + inner, y, { size: fs - 0.5, weight: 500, color: t.muted });
      y += step;
      text(eq, card.x + inner, y, { size: fitSize(eq, fs + 1, 700, card.w - 2 * inner), weight: 700 });

      // Diagramm
      const chart = narrow ? { x: pad, y: card.y + card.h + gap, w: W - 2 * pad, h: H - pad - (card.y + card.h + gap) } : { x: card.x + card.w + gap, y: below, w: W - pad - (card.x + card.w + gap), h: full };
      drawCard(g, chart, t);
      drawBpChart({ x: chart.x + inner, y: chart.y + 10, w: chart.w - 2 * inner, h: chart.h - 16 }, n);
    }

    function drawBpChart(r: { x: number; y: number; w: number; h: number }, n: number): void {
      const g = surface.g;
      const t = th();
      const small = r.w < 360;
      const fs = 12;
      text(tx('Siedetemperatur in °C', 'Boiling point in °C'), r.x, r.y + fs, { size: fs + 1, weight: 700 });
      const ax = r.x + (small ? 34 : 42);
      // Hinweis „über der Linie …“ rechts neben dem Titel; passt beides nicht nebeneinander, steht er in einer zweiten Zeile
      const noteText = tx('über der Linie: bei 20 °C flüssig', 'above the line: liquid at 20 °C');
      const noteFs = fs;
      g.save();
      g.font = `700 ${fs + 1}px ${t.font}`;
      const titleW = g.measureText(tx('Siedetemperatur in °C', 'Boiling point in °C')).width;
      g.font = `500 ${noteFs}px ${t.font}`;
      const noteTwo = titleW + g.measureText(noteText).width + 14 > r.w - 4;
      g.restore();
      const top = r.y + fs * (noteTwo ? 3.7 : 2.4);
      const bottom = r.y + r.h - fs * 1.8;
      const right = r.x + r.w - 4;
      const vMin = -200;
      const vMax = 200;
      const Y = (v: number) => bottom - ((v - vMin) / (vMax - vMin)) * (bottom - top);
      g.save();
      g.font = `500 ${fs}px ${t.font}`;
      g.textAlign = 'right';
      g.textBaseline = 'middle';
      for (let v = vMin; v <= vMax; v += 100) {
        g.strokeStyle = v === 0 ? t.axis : t.grid;
        g.lineWidth = 1;
        g.beginPath();
        g.moveTo(ax, Y(v));
        g.lineTo(right, Y(v));
        g.stroke();
        g.fillStyle = t.muted;
        g.fillText(ctx.fmt.num(v, 0), ax - 5, Y(v));
      }
      const bw = (right - ax) / SERIES.length;
      SERIES.forEach((s, k) => {
        const x = ax + k * bw + bw * 0.18;
        const w = bw * 0.64;
        const sel = s.n === n;
        g.fillStyle = sel ? t.series[0]! : withAlpha(t.series[0]!, 0.3);
        const y0 = Y(0);
        const y1 = Y(s.bp);
        g.fillRect(x, Math.min(y0, y1), w, Math.max(1.5, Math.abs(y1 - y0)));
        g.fillStyle = sel ? t.text : t.muted;
        g.textAlign = 'center';
        g.textBaseline = 'top';
        g.font = `${sel ? 800 : 500} ${fs}px ${t.font}`;
        g.fillText(`C${subs(s.n)}`, x + w / 2, bottom + 4);
        if (sel) {
          // reicht die Säule fast bis zur Beschriftung, steht die Zahl rechts daneben
          const low = s.bp < 0 && y1 + 3 + fs > bottom;
          g.textAlign = low ? 'left' : 'center';
          g.textBaseline = low ? 'bottom' : s.bp < 0 ? 'top' : 'bottom';
          g.fillText(fmt(s.bp, 0), low ? x + w + 4 : x + w / 2, low ? y1 + 1 : s.bp < 0 ? y1 + 3 : y1 - 3);
        }
      });
      // Raumtemperatur
      g.setLineDash([5, 4]);
      g.strokeStyle = t.series[3]!;
      g.lineWidth = 1.5;
      g.beginPath();
      g.moveTo(ax, Y(ROOM));
      g.lineTo(right, Y(ROOM));
      g.stroke();
      g.setLineDash([]);
      g.fillStyle = t.series[3]!;
      g.textAlign = 'left';
      g.textBaseline = 'bottom';
      g.font = `700 ${fs}px ${t.font}`;
      g.fillText('20 °C', ax + 4, Y(ROOM) - 3);
      g.font = `500 ${noteFs}px ${t.font}`;
      g.fillStyle = t.muted;
      g.textAlign = noteTwo ? 'left' : 'right';
      g.textBaseline = 'alphabetic';
      g.fillText(noteText, noteTwo ? r.x : right, r.y + fs * (noteTwo ? 2.4 : 1));
      g.restore();
    }

    /* -------------------------------------------------------------- */
    /* Isomere                                                        */
    /* -------------------------------------------------------------- */

    function drawIsomers(W: number, H: number): void {
      const t = th();
      const narrow = W < 600;
      const pad = narrow ? 8 : 12;
      const c = Math.round(p.c);
      const idx = isoIndex();
      const iso = ISOMERS[c]![idx - 1]!;
      const adj = parseSkeleton(iso.code);
      const nm = nameSkeleton(adj);
      const gap = narrow ? 8 : 12;
      const g = surface.g;
      const sty = p.ist as Sty;
      const leftW = narrow ? W - 2 * pad : W * 0.62 - pad;
      // Bühne: Formel mit Nummern, daneben (am Handy darunter) das drehbare Modell
      const hero = { x: pad, y: pad, w: leftW, h: narrow ? H * 0.41 : H * 0.6 };
      drawModelStage(g, hero, t, t.series[0]!);
      const name = nm.name[lang()];
      const nameSize = narrow ? 20 : 26;
      text(name, hero.x + 16, hero.y + nameSize + 6, { size: fitSize(name, nameSize, 800, hero.w - 32), weight: 800, color: t.series[0] });
      text(`${formulaPlain(c)} · ${tx('Isomer', 'isomer')} ${idx} ${tx('von', 'of')} ${isomerCount(c)}`, hero.x + 16, hero.y + nameSize + (narrow ? 23 : 28), { size: narrow ? 13 : 14, weight: 600, color: t.muted });
      const y0 = hero.y + nameSize + (narrow ? 28 : 34);
      const free = { x: hero.x + 10, y: y0, w: hero.w - 20, h: hero.y + hero.h - y0 - 20 };
      if (is3D(sty)) drawModel(adj, nm.chain, style3D(sty), free, true);
      else {
        const cut = 0.52;
        drawStyled(adj, nm.chain, sty, { x: free.x, y: free.y, w: free.w * cut - 6, h: free.h }, { highlight: true, numbers: true });
        drawModel(adj, nm.chain, 'ballstick', { x: free.x + free.w * cut + 6, y: free.y, w: free.w * (1 - cut) - 6, h: free.h }, false);
      }
      turnHint(hero.x + hero.w - 14, hero.y + hero.h - 10, 'right');
      // Schritte
      const fs = narrow ? 12.5 : 14;
      const inner = narrow ? 12 : 18;
      const card = { x: pad, y: hero.y + hero.h + gap, w: leftW, h: 0 };
      const parent = alkaneName(nm.chain.length)[lang()];
      const steps: string[] = [
        tx(`1. Längste Kette: ${nm.chain.length} C-Atome → ${parent}`, `1. Longest chain: ${nm.chain.length} C atoms → ${parent}`),
      ];
      if (nm.subs.length) {
        const list = nm.subs
          .slice()
          .sort((x, y2) => x.locant - y2.locant)
          .map((s) => { const nmS = alkylName(s.size)[lang()]; return `${lang() === 'de' ? nmS[0]!.toUpperCase() + nmS.slice(1) : nmS} ${tx('an', 'at')} C${s.locant}`; })
          .join(', ');
        steps.push(tx(`2. Nummerieren, Reste möglichst klein: ${list}`, `2. Number it, substituents as low as possible: ${list}`));
        const multi = nm.subs.length > 1;
        steps.push(
          multi
            ? tx('3. Gleiche Reste mit Di-, Tri- zusammenfassen, verschiedene alphabetisch ordnen', '3. Combine identical substituents with di-, tri-; list different ones alphabetically')
            : tx('3. Nummer und Rest vor den Namen der Hauptkette setzen', '3. Put the number and substituent in front of the main chain name'),
        );
      } else steps.push(tx('2. Keine Verzweigung: unverzweigtes Alkan', '2. No branching: unbranched alkane'));
      g.font = `500 ${fs}px ${t.font}`;
      const stepLines = steps.map((v) => wrapLines(v, card.w - 2 * inner, (x) => g.measureText(x).width));
      const lh = fs * 1.42;
      const need = stepLines.reduce((sum, l) => sum + l.length * lh + 5, 0) + (narrow ? 14 : 20);
      card.h = narrow ? need : H - pad - card.y;
      drawCard(g, card, t, t.series[0]!);
      g.font = `500 ${fs}px ${t.font}`;
      g.fillStyle = t.text;
      g.textAlign = 'left';
      g.textBaseline = 'middle';
      let y = card.y + (card.h - need) / 2 + (narrow ? 9 : 12) + lh / 2;
      for (const l of stepLines) {
        for (const line of l) {
          g.fillText(line, card.x + inner, y);
          y += lh;
        }
        y += 5;
      }
      // Siedetemperaturen aller Isomere
      const chart = narrow ? { x: pad, y: card.y + card.h + gap, w: W - 2 * pad, h: H - pad - (card.y + card.h + gap) } : { x: pad + leftW + gap, y: pad, w: W - 2 * pad - leftW - gap, h: H - 2 * pad };
      drawCard(g, chart, t);
      drawIsoChart({ x: chart.x + inner, y: chart.y + 12, w: chart.w - 2 * inner, h: chart.h - 22 }, c, idx);
    }

    function drawIsoChart(r: { x: number; y: number; w: number; h: number }, c: number, idx: number): void {
      drawValueRows(surface.g, r, {
        theme: th(),
        title: tx('Siedetemperatur in °C', 'Boiling point in °C'),
        rows: ISOMERS[c]!.map((iso) => {
          const adj = parseSkeleton(iso.code);
          const nm = nameSkeleton(adj);
          return { name: nm.name[lang()], value: iso.bp, picture: (box) => drawStyled(adj, nm.chain, 'skelett', box, {}, 24) };
        }),
        selected: idx - 1,
        format: (v) => fmt(v, 1),
        note: tx('Je stärker verzweigt, desto kugeliger das Molekül und desto niedriger die Siedetemperatur.', 'The more branched, the more spherical the molecule and the lower the boiling point.'),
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
              const adj = parseSkeleton(task.show!);
              drawCondensed(adj, layout(adj, nameSkeleton(adj).chain, false), r, {});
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
        ctx.readout('name', alkaneName(n)[lang()]);
        ctx.readout('formula', formulaPlain(n));
        ctx.readout('bp', fmt(SERIES[n - 1]!.bp, 1));
      } else if (m === 'isomere') {
        const c = Math.round(p.c);
        const iso = ISOMERS[c]![isoIndex() - 1]!;
        ctx.readout('name', nameSkeleton(parseSkeleton(iso.code)).name[lang()]);
        ctx.readout('formula', formulaPlain(c));
        ctx.readout('bp', fmt(iso.bp, 1));
      } else {
        ctx.readout('name', null);
        ctx.readout('formula', null);
        ctx.readout('bp', null);
      }
    }

    return {
      update(changed, source) {
        const fresh = source === 'init' || source === 'replace';
        if (source === 'input' && changed.has('c') && p.i > isomerCount(Math.round(p.c))) {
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
          ctx.set({ i: isoIndex() >= isomerCount(Math.round(p.c)) ? 1 : isoIndex() + 1 });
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

