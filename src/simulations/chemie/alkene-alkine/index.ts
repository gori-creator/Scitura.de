import { defineSimulation, drawCard, drawImageFit, roundRect, Surface, TaskSheet, withAlpha, wrapLines } from '../../../sim-core';
import { buildMolecule, drawLabBench, drawModelStage, drawMolecule, drawTestTube, drawTubeRack, drawValueRows, fitMolecule, liquidColor, ModelView, mixColor, moleculeLayout, RACK_ASPECT, RACK_TUBE_ABOVE, readAtomColors, substanceColor, type AtomColors, type ChemTheme, type Model3DStyle, type Molecule, type MoleculeStyle } from '../../../sim-core/chem';
import {
  BONDS,
  bp,
  checkTask,
  decolorsBromine,
  FAMILIES,
  FAMILY_NAME,
  formulaPlain,
  frameGeometry,
  GENERAL,
  ISOMER_SETS,
  makeTask,
  N_MAX,
  N_MIN,
  seriesFrame,
  setById,
  type AeTask,
  type Family,
  type Frame,
} from './model';

const L = (de: string, en: string) => ({ de, en });

type Mode = 'vergleich' | 'isomere' | 'ueben';
type Sty = 'voll' | 'skelett' | 'kugel' | 'kalotte';
const STY_STYLE: Record<Sty, MoleculeStyle> = { voll: 'lewis', skelett: 'skeletal', kugel: 'ballstick', kalotte: 'spacefill' };
/** Bromwasser (Stofffarbe, unabhängig vom Farbschema) */

const STY_OPTIONS = [
  { value: 'voll', label: L('Strukturformel', 'Structural formula') },
  { value: 'skelett', label: L('Skelettformel', 'Skeletal formula') },
  { value: 'kugel', label: L('Kugel-Stab-Modell', 'Ball-and-stick model') },
  { value: 'kalotte', label: L('Kalottenmodell', 'Space-filling model') },
];

/**
 * Alkene und Alkine: Alkan, Alken und Alkin gleicher C-Zahl nebeneinander
 * (Formel, Bindung, Länge, Winkel, Siedetemperatur, Bromwasser-Probe),
 * Isomere mit cis/trans, Aufgaben.
 */
export default defineSimulation({
  id: 'alkene-alkine',
  layout: { aspect: 1.55, aspectNarrow: 0.55 },
  // Fotos für die Bromwasser-Probe (aus anderen Simulationen übernommen)
  images: { bench: 'labortisch.webp', rack: 'staender.webp', drops: 'tropfflasche.webp' },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'vergleich', label: L('Alkan, Alken, Alkin', 'Alkane, alkene, alkyne') },
        { value: 'isomere', label: L('Isomere und cis/trans', 'Isomers and cis/trans') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'vergleich',
    },
    { key: 'n', type: 'number', label: L('Kohlenstoffatome n', 'Carbon atoms n'), min: N_MIN, max: N_MAX, step: 1, default: 2, visibleIf: (v) => v.mode === 'vergleich' },
    { key: 'sty', type: 'choice', label: L('Darstellung', 'Representation'), options: STY_OPTIONS, default: 'voll', visibleIf: (v) => v.mode === 'vergleich' },
    { key: 'br', type: 'boolean', label: L('Bromwasser zugegeben', 'Bromine water added'), default: false, visibleIf: (v) => v.mode === 'vergleich' },
    {
      key: 'set',
      type: 'choice',
      label: L('Summenformel', 'Molecular formula'),
      options: ISOMER_SETS.map((s) => ({ value: s.id, label: L(formulaPlain(s.family, s.n), formulaPlain(s.family, s.n)) })),
      default: 'c4h8',
      visibleIf: (v) => v.mode === 'isomere',
    },
    { key: 'i', type: 'number', label: L('Isomer Nr.', 'Isomer no.'), min: 1, max: 6, step: 1, default: 2, visibleIf: (v) => v.mode === 'isomere' },
    { key: 'ist', type: 'choice', label: L('Darstellung', 'Representation'), options: STY_OPTIONS, default: 'skelett', visibleIf: (v) => v.mode === 'isomere' },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 12, placeholder: L('eine Zahl', 'a number'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  actions: [
    { id: 'brom', label: L('Bromwasser-Probe', 'Bromine water test'), primary: true, visibleIf: (v) => v.mode === 'vergleich' },
    { id: 'nextIso', label: L('Nächstes Isomer', 'Next isomer'), primary: true, visibleIf: (v) => v.mode === 'isomere' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'next', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'vergleich'
      ? L('Vergleiche Alkan, Alken und Alkin mit gleich vielen C-Atomen. Mit der Bromwasser-Probe erkennst du Mehrfachbindungen.', 'Compare an alkane, alkene and alkyne with the same number of carbon atoms. The bromine water test reveals multiple bonds.')
      : v.mode === 'isomere'
        ? L('Gleiche Summenformel, andere Lage der Mehrfachbindung oder Verzweigung. Um eine Doppelbindung kann sich das Molekül nicht drehen: cis und trans sind verschiedene Stoffe.', 'Same molecular formula, different position of the multiple bond or branching. The molecule cannot rotate about a double bond: cis and trans are different substances.')
        : L('Bei Auswahlaufgaben gibst du die Nummer der richtigen Antwort ein.', 'For choice tasks, enter the number of the right answer.'),
  readouts: [
    { key: 'name', label: L('Name', 'Name') },
    { key: 'bp', label: L('Siedetemperatur in °C', 'Boiling point in °C') },
  ],
  presets: [
    { id: 'c2', label: L('Ethan, Ethen, Ethin', 'Ethane, ethene, ethyne'), values: { mode: 'vergleich', n: 2, sty: 'voll', br: false } },
    { id: 'model', label: L('Kugel-Stab-Modelle', 'Ball-and-stick models'), values: { mode: 'vergleich', n: 2, sty: 'kugel', br: false } },
    { id: 'brom', label: L('Bromwasser-Probe mit C₅', 'Bromine water test with C₅'), values: { mode: 'vergleich', n: 5, sty: 'skelett', br: true } },
    { id: 'cis', label: L('cis-But-2-en', 'cis-but-2-ene'), values: { mode: 'isomere', set: 'c4h8', i: 2, ist: 'kugel' } },
    { id: 'trans', label: L('trans-But-2-en', 'trans-but-2-ene'), values: { mode: 'isomere', set: 'c4h8', i: 3, ist: 'kugel' } },
    { id: 'pentin', label: L('Pentine', 'Pentynes'), values: { mode: 'isomere', set: 'c5h8', i: 2, ist: 'skelett' } },
    { id: 'quiz', label: L('Üben', 'Practice'), values: { mode: 'ueben', qn: 1, qa: '' } },
  ],
  strings: {
    de: {
      canvas: 'Alkene und Alkine',
      canvasCompare: 'Alkan, Alken und Alkin mit gleicher C-Zahl nebeneinander mit Bindungsdaten und Reagenzgläsern mit Bromwasser',
      canvasIso: 'Isomer eines Alkens oder Alkins mit markierter Mehrfachbindung und Siedetemperaturen aller Isomere',
      canvasQuiz: 'Übungsaufgabe zu Alkenen und Alkinen',
    },
    en: {
      canvas: 'Alkenes and alkynes',
      canvasCompare: 'Alkane, alkene and alkyne with the same number of carbon atoms side by side with bond data and test tubes of bromine water',
      canvasIso: 'Isomer of an alkene or alkyne with the multiple bond highlighted and boiling points of all isomers',
      canvasQuiz: 'Practice task on alkenes and alkynes',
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

    let task: AeTask = makeTask(1);
    let verdict: boolean | null = null;
    let tries = 0;
    let badInput = false;
    let score = { right: 0, all: 0 };

    const fmt = (x: number, d: number) => ctx.fmt.fixed(x, d);
    const set = () => setById(p.set);
    const isoIndex = () => Math.max(1, Math.min(set().list.length, Math.round(p.i)));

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


    function toMolecule(fr: Frame): Molecule {
      const { P, bonds } = frameGeometry(fr);
      return buildMolecule({ id: fr.id, name: fr.name, formula: '', atoms: P.map((q) => ['C', q.x, q.y] as [string, number, number]), bonds });
    }

    /** Molekül eines Gerüsts in ein Rechteck zeichnen, Mehrfachbindung hinterlegt */
    function drawFrame(fr: Frame, sty: Sty, box: { x: number; y: number; w: number; h: number }, highlight: boolean, max = 56): void {
      const mol = toMolecule(fr);
      const style = STY_STYLE[sty];
      // Ganz gerade Moleküle (Ethin, But-2-in) waagerecht legen
      const C = frameGeometry(fr).P;
      const ang = Math.atan2(C[C.length - 1]!.y - C[0]!.y, C[C.length - 1]!.x - C[0]!.x);
      const straight = C.every((q) => Math.abs((q.x - C[0]!.x) * Math.sin(ang) - (q.y - C[0]!.y) * Math.cos(ang)) < 1e-6);
      const rotation = straight ? -ang : 0;
      const bond = fitMolecule(mol, style, straight ? box.w * 0.84 : box.w, straight ? box.h * 1.4 : box.h, max);
      const cx = box.x + box.w / 2;
      const cy = box.y + box.h / 2;
      const g = surface.g;
      if (highlight && sty !== 'kalotte') {
        const pos = moleculeLayout(mol, { style, cx, cy, bond, rotation });
        g.save();
        g.strokeStyle = withAlpha(th().series[0]!, 0.28);
        g.lineWidth = Math.max(8, bond * 0.42);
        g.lineCap = 'round';
        for (const b of mol.bonds) {
          if (b.order < 2) continue;
          g.beginPath();
          g.moveTo(pos[b.a]!.x, pos[b.a]!.y);
          g.lineTo(pos[b.b]!.x, pos[b.b]!.y);
          g.stroke();
        }
        g.restore();
      }
      drawMolecule(g, mol, { style, cx, cy, bond, colors, theme: th(), rotation });
    }

    /* -------------------------------------------------------------- */
    /* Vergleich                                                      */
    /* -------------------------------------------------------------- */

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

    const modelOptions = (fr: Frame, style: Model3DStyle, box: Box, max: number) => ({ key: fr.id, build: () => toMolecule(fr), style, box, max });
    /** Drehbares Modell; die Atome der Mehrfachbindung leuchten */
    function drawModel(fr: Frame, style: Model3DStyle, box: Box, max: number): void {
      view.draw(surface.g, {
        ...modelOptions(fr, style, box, max),
        colors,
        theme: th(),
        glow: (m) => [{ atoms: m.bonds.filter((b) => b.order > 1).flatMap((b) => [b.a, b.b]), color: th().series[0]! }],
      });
    }

    const tubeColor = (f: Family): string => (p.br && decolorsBromine(f) ? mixColor(liquidColor(th()), '#ffffff', th().dark ? 0.25 : 0.6) : substanceColor('bromineWater', th()));
    const tubeNote = (f: Family): string =>
      !p.br ? tx('Bromwasser', 'bromine water') : decolorsBromine(f) ? tx('entfärbt', 'colourless') : tx('bleibt braun', 'stays brown');

    /** Bromwasser-Probe: Ständer mit drei Gläsern auf dem Labortisch, rechts das Ergebnis */
    function drawBromineTest(r: Box, n: number): void {
      const g = surface.g;
      const t = th();
      const narrow = r.w < 560;
      drawCard(g, r, t);
      const sceneW = r.w * (narrow ? 0.44 : 0.5);
      const scene = { x: r.x + 1, y: r.y + 1, w: sceneW, h: r.h - 2 };
      g.save();
      roundRect(g, scene.x, scene.y, r.w - 2, scene.h, 12);
      g.clip();
      drawLabBench(g, { ...scene, top: scene.y + scene.h * 0.7, theme: t, image: image('bench') });
      const bottom = scene.y + scene.h * 0.93;
      const drops = image('drops');
      const rackW = Math.min((bottom - scene.y - 10) / (RACK_ASPECT + 0.06), sceneW * (narrow ? 0.94 : 0.66));
      const rackX = narrow ? scene.x + (sceneW - rackW) / 2 : scene.x + 16;
      drawTubeRack(g, {
        x: rackX,
        bottom,
        w: rackW,
        theme: t,
        image: image('rack'),
        tube: (i, s) => drawTestTube(g, { x: s.x, y: s.bottom, h: Math.min(s.h, s.bottom - scene.y - 8), w: s.w, theme: t, level: 0.55, liquid: tubeColor(FAMILIES[i]!) }),
      });
      if (!narrow && drops) {
        const h = Math.min(scene.h * 0.7, 130);
        drawImageFit(g, drops, { x: rackX + rackW + 18, y: bottom - h, w: scene.x + sceneW - rackX - rackW - 34, h });
      }
      g.restore();
      // Ergebnis: Reihenfolge wie im Ständer
      const x = scene.x + sceneW + (narrow ? 12 : 22);
      const w = r.x + r.w - x - (narrow ? 10 : 18);
      const title = tx('Bromwasser-Probe', 'Bromine water test');
      text(title, x, r.y + (narrow ? 22 : 30), { size: fitSize(title, narrow ? 14 : 16, 750, w), weight: 750 });
      const note = p.br
        ? tx('Brom lagert sich an die Mehrfachbindung an.', 'Bromine adds to the multiple bond.')
        : tx('Alle drei Gläser enthalten Bromwasser.', 'All three tubes contain bromine water.');
      const nfs = narrow ? 12 : 13;
      g.save();
      g.font = `500 ${nfs}px ${t.font}`;
      const lines = wrapLines(note, w, (s) => g.measureText(s).width);
      g.restore();
      const noteTop = r.y + r.h - 12 - lines.length * nfs * 1.35;
      const y0 = r.y + (narrow ? 32 : 44);
      const step = Math.min(narrow ? 24 : 30, (noteTop - y0 - 4) / 3);
      FAMILIES.forEach((f, i) => {
        const y = y0 + step * (i + 0.5);
        g.save();
        g.beginPath();
        g.arc(x + 6, y, 6, 0, Math.PI * 2);
        g.fillStyle = tubeColor(f);
        g.fill();
        g.strokeStyle = t.axis;
        g.lineWidth = 1;
        g.stroke();
        g.restore();
        const nm = seriesFrame(f, n).name[lang()];
        const nw = (narrow && !p.br ? w : w * 0.5) - 18;
        text(nm, x + 20, y, { size: fitSize(nm, narrow ? 12 : 14, 650, nw), weight: 650, base: 'middle' });
        if (narrow && !p.br) return;
        const res = tubeNote(f);
        text(res, x + w, y, { size: fitSize(res, narrow ? 12 : 14, 750, w * 0.5), weight: 750, align: 'right', base: 'middle', color: p.br ? (decolorsBromine(f) ? t.series[2] : t.series[3]) : t.muted });
      });
      lines.forEach((l, i) => text(l, x, noteTop + nfs * 1.35 * (i + 0.8), { size: nfs, weight: 500, color: t.muted }));
    }

    function drawCompare(W: number, H: number): void {
      const t = th();
      const g = surface.g;
      const narrow = W < 600;
      const pad = narrow ? 8 : 12;
      const gap = narrow ? 8 : 12;
      const n = Math.round(p.n);
      const sty = p.sty as Sty;
      const foot = n === 2 ? (narrow ? 32 : 18) : 0;
      const rows = (f: Family): [string, string][] => [
        [tx('Bindung', 'Bond'), `${BONDS[f].name[lang()].split(' ').pop()} · ${BONDS[f].length} pm`],
        [tx('Winkel', 'Angle'), `${ctx.fmt.num(BONDS[f].angle, 1)}°`],
        [tx('Siedetemp.', 'Boiling pt.'), `${fmt(bp(f, n), 1)} °C${f === 'in' && n === 2 ? '*' : ''}`],
      ];
      const testH = narrow ? H * 0.23 : H * 0.275;
      const cardsH = H - 2 * pad - gap - testH - foot;
      const cells = FAMILIES.map((_, k): Box =>
        narrow ? { x: pad, y: pad + k * ((cardsH + gap) / 3), w: W - 2 * pad, h: (cardsH - 2 * gap) / 3 } : { x: pad + k * ((W - 2 * pad + gap) / 3), y: pad, w: (W - 2 * pad - 2 * gap) / 3, h: cardsH },
      );
      const formula = !is3D(sty);
      // Am Handy ist die lange Strukturformel neben einem Modell nicht lesbar: dann steht sie allein
      const alone = narrow && sty === 'voll' && n > 2;
      const formulaH = !formula ? 0 : sty === 'voll' ? 92 : 58;
      // Zwei C-Atome: Modell und Formel passen nebeneinander
      const pair = !narrow && n === 2 && formula;
      // Platz für das Modell je Karte; alle drei bekommen denselben Maßstab, damit man sie vergleichen kann
      const spots = cells.map((c): Box => (narrow ? { x: c.x + 6, y: c.y + 26, w: c.w * 0.5 - 6, h: c.h - 30 - (formula ? c.h * 0.36 : 0) } : { x: c.x + 10, y: c.y + 58, w: pair ? c.w * 0.54 - 10 : c.w - 20, h: c.h - 58 - 66 - (formula && !pair ? formulaH + 4 : 0) }));
      const scale = Math.min(...FAMILIES.map((f, k) => view.fit(modelOptions(seriesFrame(f, n), style3D(sty), spots[k]!, 62))));
      view.area = { x: pad, y: pad, w: narrow ? (W - 2 * pad) * 0.5 : W - 2 * pad, h: narrow ? cardsH : spots[0]!.y + spots[0]!.h - pad };
      FAMILIES.forEach((f, k) => {
        const c = cells[k]!;
        const m = spots[k]!;
        const fr = seriesFrame(f, n);
        drawModelStage(g, c, t, t.series[0]!);
        const nm = fr.name[lang()];
        if (narrow) {
          const size = fitSize(nm, 18, 800, c.w * 0.45);
          text(nm, c.x + 12, c.y + 21, { size, weight: 800, color: t.series[0] });
          text(formulaPlain(f, n), c.x + c.w - 12, c.y + 21, { size: 14, weight: 700, align: 'right' });
        } else {
          text(nm, c.x + 16, c.y + 32, { size: fitSize(nm, 25, 800, c.w - 90), weight: 800, color: t.series[0] });
          text(formulaPlain(f, n), c.x + c.w - 16, c.y + 31, { size: 16, weight: 700, align: 'right' });
          text(`${FAMILY_NAME[f][lang()]} · ${GENERAL[f]}`, c.x + 16, c.y + 52, { size: 13, weight: 600, color: t.muted });
        }
        if (alone) {
          drawFrame(fr, sty, { x: m.x + 2, y: c.y + 28, w: m.w - 2, h: c.h - 36 }, true, 44);
        } else drawModel(fr, style3D(sty), m, scale);
        if (formula && !alone) drawFrame(fr, sty, narrow ? { x: m.x + 4, y: m.y + m.h + 2, w: m.w - 8, h: c.h * 0.36 - 8 } : pair ? { x: m.x + m.w + 2, y: m.y, w: c.w * 0.46 - 14, h: m.h } : { x: c.x + 14, y: m.y + m.h + 4, w: c.w - 28, h: formulaH }, true, narrow ? 30 : 40);
        const list = rows(f);
        const fs = narrow ? 12 : 13;
        const step = narrow ? Math.min(22, (c.h - 40) / 3) : 19;
        const x0 = narrow ? c.x + c.w * 0.54 : c.x + 16;
        let y = narrow ? c.y + 26 + (c.h - 26 - 3 * step) / 2 + step * 0.6 : c.y + c.h - 14 - (list.length - 1) * step;
        for (const [a, b] of list) {
          text(a, x0, y, { size: fs, weight: 500, color: t.muted });
          text(b, c.x + c.w - (narrow ? 12 : 16), y, { size: fitSize(b, fs + 0.5, 700, c.x + c.w - x0 - 86), weight: 700, align: 'right' });
          y += step;
        }
      });
      drawBromineTest({ x: pad, y: pad + cardsH + gap, w: W - 2 * pad, h: testH }, n);
      if (n === 2) {
        g.save();
        g.font = `500 12px ${t.font}`;
        const note = tx('* Ethin geht bei −84 °C direkt vom festen in den gasförmigen Zustand über.', '* Ethyne passes directly from solid to gas at −84 °C.');
        const lines = wrapLines(note, W - 2 * pad - 8, (s) => g.measureText(s).width);
        g.restore();
        lines.forEach((l, i) => text(l, pad + 4, H - foot + 8 + i * 15, { size: 12, weight: 500, color: t.muted }));
      }
    }

    /* -------------------------------------------------------------- */
    /* Isomere                                                        */
    /* -------------------------------------------------------------- */

    function drawIsomers(W: number, H: number): void {
      const t = th();
      const g = surface.g;
      const narrow = W < 600;
      const pad = narrow ? 8 : 12;
      const gap = narrow ? 8 : 12;
      const s = set();
      const idx = isoIndex();
      const fr = s.list[idx - 1]!;
      const sty = p.ist as Sty;
      const leftW = narrow ? W - 2 * pad : W * 0.62 - pad;
      const hero = { x: pad, y: pad, w: leftW, h: narrow ? H * 0.4 : H * 0.64 };
      drawModelStage(g, hero, t, t.series[0]!);
      const name = fr.name[lang()];
      const nameSize = narrow ? 20 : 26;
      text(name, hero.x + 16, hero.y + nameSize + 6, { size: fitSize(name, nameSize, 800, hero.w - 32), weight: 800, color: t.series[0] });
      text(`${formulaPlain(s.family, s.n)} · ${tx('Isomer', 'isomer')} ${idx} ${tx('von', 'of')} ${s.list.length}`, hero.x + 16, hero.y + nameSize + (narrow ? 23 : 28), { size: narrow ? 13 : 14, weight: 600, color: t.muted });
      const y0 = hero.y + nameSize + (narrow ? 30 : 36);
      const free = { x: hero.x + 10, y: y0, w: hero.w - 20, h: hero.y + hero.h - y0 - 22 };
      if (is3D(sty)) {
        view.area = free;
        drawModel(fr, style3D(sty), free, 88);
      } else {
        const cut = 0.44;
        drawFrame(fr, sty, { x: free.x + 4, y: free.y, w: free.w * cut - 10, h: free.h }, true, 62);
        const box = { x: free.x + free.w * cut + 6, y: free.y, w: free.w * (1 - cut) - 6, h: free.h };
        view.area = box;
        drawModel(fr, 'ballstick', box, 88);
      }
      view.hint(g, lang(), hero.x + hero.w - 14, hero.y + hero.h - 10, 'right', t);

      const fs = narrow ? 13 : 14.5;
      const inner = narrow ? 12 : 18;
      const lines: string[] = [];
      if (fr.ez === 'cis') lines.push(tx('cis: Die beiden CH₃-Gruppen liegen auf derselben Seite der Doppelbindung.', 'cis: the two CH₃ groups lie on the same side of the double bond.'));
      if (fr.ez === 'trans') lines.push(tx('trans: Die beiden CH₃-Gruppen liegen sich gegenüber.', 'trans: the two CH₃ groups lie on opposite sides.'));
      if (fr.ez) lines.push(tx('Um die Doppelbindung kann sich das Molekül nicht drehen. cis- und trans-Form sind deshalb zwei verschiedene Stoffe.', 'The molecule cannot rotate about the double bond, so the cis and trans forms are two different substances.'));
      else if (s.family === 'in') lines.push(tx('Die Dreifachbindung ist linear: Die beiden C-Atome und ihre Nachbarn liegen auf einer Geraden. cis/trans gibt es hier nicht.', 'The triple bond is linear: both carbon atoms and their neighbours lie on a straight line. There is no cis/trans here.'));
      else lines.push(tx('Die Nummer gibt das erste C-Atom der Doppelbindung an. Die Kette wird so nummeriert, dass sie möglichst klein ist.', 'The number gives the first carbon atom of the double bond. The chain is numbered so that it is as low as possible.'));
      g.save();
      g.font = `500 ${fs}px ${t.font}`;
      const parts = lines.map((l) => wrapLines(l, leftW - 2 * inner, (v) => g.measureText(v).width));
      g.restore();
      const lh = fs * 1.42;
      const need = parts.reduce((sum, l) => sum + l.length * lh + 6, 0) + (narrow ? 14 : 20);
      const card = { x: pad, y: hero.y + hero.h + gap, w: leftW, h: narrow ? need : H - pad - hero.y - hero.h - gap };
      drawCard(g, card, t, t.series[0]!);
      let y = card.y + (card.h - need) / 2 + (narrow ? 10 : 13) + lh / 2;
      for (const l of parts) {
        for (const line of l) {
          text(line, card.x + inner, y, { size: fs, weight: 500, base: 'middle' });
          y += lh;
        }
        y += 6;
      }
      const chart = narrow ? { x: pad, y: card.y + card.h + gap, w: W - 2 * pad, h: H - pad - card.y - card.h - gap } : { x: pad + leftW + gap, y: pad, w: W - 2 * pad - leftW - gap, h: H - 2 * pad };
      drawCard(g, chart, t);
      drawValueRows(g, { x: chart.x + inner, y: chart.y + 12, w: chart.w - 2 * inner, h: chart.h - 22 }, {
        theme: t,
        title: tx('Siedetemperatur in °C', 'Boiling point in °C'),
        rows: s.list.map((x) => ({ name: x.name[lang()], value: x.bp, picture: (box) => drawFrame(x, 'skelett', box, false, 26) })),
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
              drawFrame(task.show!, 'skelett', r, false);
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
      if (m === 'isomere') {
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
        surface.canvas.setAttribute('aria-label', ctx.t(m === 'vergleich' ? 'canvasCompare' : m === 'isomere' ? 'canvasIso' : 'canvasQuiz'));
        updateReadouts();
      },
      action(id) {
        if (id === 'brom') {
          ctx.set({ br: !p.br });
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
        drawCompare(W, H);
      },
      destroy: () => surface.destroy(),
    };
  },
});
