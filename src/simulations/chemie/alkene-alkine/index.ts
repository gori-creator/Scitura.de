import { defineSimulation, Surface, withAlpha } from '../../../sim-core';
import { buildMolecule, drawMolecule, drawTestTube, fitMolecule, mixColor, moleculeLayout, readAtomColors, type AtomColors, type ChemTheme, type Molecule, type MoleculeStyle } from '../../../sim-core/chem';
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
const BROMINE = '#c8741e';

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
    surface.autoZoom(720, 460);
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

    function drawTube(x: number, bottom: number, h: number, f: Family): void {
      const t = th();
      const reacted = p.br && decolorsBromine(f);
      const liquid = reacted ? mixColor(t.bg, t.dark ? '#9fb4c8' : '#a9c4dc', 0.3) : BROMINE;
      drawTestTube(surface.g, { x, y: bottom, h, theme: t, level: 0.45, liquid });
    }

    function drawCompare(W: number, H: number): void {
      const t = th();
      const narrow = W < 600;
      const pad = narrow ? 12 : 18;
      const n = Math.round(p.n);
      const sty = p.sty as Sty;
      const rows = (f: Family): [string, string][] => [
        [tx('Bindung', 'Bond'), BONDS[f].name[lang()].replace(/^\S+ /, '')],
        [tx('Länge', 'Length'), `${BONDS[f].length} pm`],
        [tx('Winkel', 'Angle'), `${ctx.fmt.num(BONDS[f].angle, 1)}°`],
        [tx('Siedetemp.', 'Boiling pt.'), `${fmt(bp(f, n), 1)} °C${f === 'in' && n === 2 ? '*' : ''}`],
      ];
      const tubeNote = (f: Family) =>
        !p.br ? tx('Bromwasser', 'bromine water') : decolorsBromine(f) ? tx('entfärbt', 'decolourised') : tx('bleibt braun', 'stays brown');
      if (!narrow) {
        const colW = (W - 2 * pad) / 3;
        FAMILIES.forEach((f, k) => {
          const x0 = pad + k * colW;
          const cx = x0 + colW / 2;
          const fr = seriesFrame(f, n);
          if (k > 0) {
            surface.g.strokeStyle = t.grid;
            surface.g.lineWidth = 1;
            surface.g.beginPath();
            surface.g.moveTo(x0, pad);
            surface.g.lineTo(x0, H - pad);
            surface.g.stroke();
          }
          text(FAMILY_NAME[f][lang()], cx, pad + 14, { size: 13, weight: 600, color: t.muted, align: 'center' });
          const nm = fr.name[lang()];
          text(nm, cx, pad + 40, { size: fitSize(nm, 24, 800, colW - 16), weight: 800, color: t.series[0], align: 'center' });
          text(`${formulaPlain(f, n)}  ·  ${GENERAL[f]}`, cx, pad + 62, { size: 14, weight: 700, align: 'center' });
          drawFrame(fr, sty, { x: x0 + 12, y: pad + 74, w: colW - 24, h: H * 0.36 }, true, 52);
          let y = pad + 82 + H * 0.36 + 8;
          for (const [a, b] of rows(f)) {
            text(a, x0 + 14, y, { size: 12.5, weight: 500, color: t.muted });
            text(b, x0 + colW - 14, y, { size: fitSize(b, 13.5, 700, colW * 0.6), weight: 700, align: 'right' });
            y += 20;
          }
          const tubeBottom = H - pad - (n === 2 ? 40 : 24);
          const tubeH = Math.min(110, tubeBottom - y);
          drawTube(cx, tubeBottom, tubeH, f);
          text(tubeNote(f), cx, tubeBottom + 18, { size: 12.5, weight: 700, color: p.br ? (decolorsBromine(f) ? t.series[2] : BROMINE) : t.muted, align: 'center' });
        });
      } else {
        const rowH = (H - 2 * pad - (n === 2 ? 32 : 18)) / 3;
        FAMILIES.forEach((f, k) => {
          const y0 = pad + k * rowH;
          const fr = seriesFrame(f, n);
          if (k > 0) {
            surface.g.strokeStyle = t.grid;
            surface.g.lineWidth = 1;
            surface.g.beginPath();
            surface.g.moveTo(pad, y0);
            surface.g.lineTo(W - pad, y0);
            surface.g.stroke();
          }
          const nm = `${fr.name[lang()]}  ${formulaPlain(f, n)}`;
          text(nm, pad, y0 + 18, { size: fitSize(nm, 16, 800, W - 2 * pad), weight: 800, color: t.series[0] });
          const molW = (W - 2 * pad) * 0.5;
          drawFrame(fr, sty, { x: pad, y: y0 + 24, w: molW, h: rowH - 30 }, true, 40);
          let y = y0 + 42;
          const x1 = pad + molW + 8;
          for (const [a, b] of rows(f)) {
            text(a, x1, y, { size: 11, weight: 500, color: t.muted });
            text(b, W - pad - 34, y, { size: fitSize(b, 12, 700, W - pad - 34 - x1 - 60), weight: 700, align: 'right' });
            y += 17;
          }
          const tubeH = Math.min(rowH - 34, 80);
          drawTube(W - pad - 12, y0 + 24 + tubeH, tubeH, f);
        });
      }
      if (n === 2) {
        // Hinweis bricht bei Bedarf in zwei Zeilen um, statt zu klein oder abgeschnitten zu sein
        const g = surface.g;
        g.save();
        g.font = `500 11px ${t.font}`;
        g.fillStyle = t.muted;
        g.textAlign = 'left';
        g.textBaseline = 'alphabetic';
        const note = tx('* Ethin geht bei −84 °C direkt vom festen in den gasförmigen Zustand über.', '* Ethyne passes directly from solid to gas at −84 °C.');
        const two = g.measureText(note).width > W - 2 * pad;
        wrapText(note, pad, H - (two ? 18 : 4), W - 2 * pad, 14);
        g.restore();
      }
    }

    /* -------------------------------------------------------------- */
    /* Isomere                                                        */
    /* -------------------------------------------------------------- */

    function drawIsomers(W: number, H: number): void {
      const t = th();
      const narrow = W < 600;
      const pad = narrow ? 14 : 22;
      const s = set();
      const idx = isoIndex();
      const fr = s.list[idx - 1]!;
      const leftW = narrow ? W - 2 * pad : W * 0.56;
      const molH = narrow ? H * 0.28 : H * 0.48;
      text(`${formulaPlain(s.family, s.n)} · ${tx('Isomer', 'isomer')} ${idx} ${tx('von', 'of')} ${s.list.length}`, pad, pad + 12, { size: narrow ? 12 : 13, weight: 600, color: t.muted });
      drawFrame(fr, p.ist as Sty, { x: pad, y: pad + 22, w: leftW, h: molH - 22 }, true, 70);
      const g = surface.g;
      let y = pad + molH + (narrow ? 20 : 30);
      const name = fr.name[lang()];
      text(name, pad, y, { size: fitSize(name, narrow ? 20 : 24, 800, leftW), weight: 800, color: t.series[0] });
      y += narrow ? 22 : 28;
      const fs = narrow ? 12.5 : 14;
      g.font = `500 ${fs}px ${t.font}`;
      g.fillStyle = t.text;
      g.textAlign = 'left';
      g.textBaseline = 'alphabetic';
      const lines: string[] = [];
      if (fr.ez === 'cis') lines.push(tx('cis: Die beiden CH₃-Gruppen liegen auf derselben Seite der Doppelbindung.', 'cis: the two CH₃ groups lie on the same side of the double bond.'));
      if (fr.ez === 'trans') lines.push(tx('trans: Die beiden CH₃-Gruppen liegen sich gegenüber.', 'trans: the two CH₃ groups lie on opposite sides.'));
      if (fr.ez) lines.push(tx('Um die Doppelbindung kann sich das Molekül nicht drehen. cis- und trans-Form sind deshalb zwei verschiedene Stoffe.', 'The molecule cannot rotate about the double bond, so the cis and trans forms are two different substances.'));
      else if (s.family === 'in') lines.push(tx('Die Dreifachbindung ist linear: Die beiden C-Atome und ihre Nachbarn liegen auf einer Geraden. cis/trans gibt es hier nicht.', 'The triple bond is linear: both carbon atoms and their neighbours lie on a straight line. There is no cis/trans here.'));
      else lines.push(tx('Die Nummer gibt das erste C-Atom der Doppelbindung an. Die Kette wird so nummeriert, dass sie möglichst klein ist.', 'The number gives the first carbon atom of the double bond. The chain is numbered so that it is as low as possible.'));
      for (const l of lines) y = wrapText(l, pad, y, leftW, fs * 1.4, narrow ? H - pad - 140 : H - 6) + 4;
      const chart = narrow ? { x: pad, y: y + 8, w: W - 2 * pad, h: H - y - 8 - pad } : { x: pad + leftW + 24, y: pad, w: W - pad - (pad + leftW + 24), h: H - 2 * pad };
      drawIsoChart(chart, idx);
    }

    function drawIsoChart(r: { x: number; y: number; w: number; h: number }, idx: number): void {
      const g = surface.g;
      const t = th();
      const list = set().list;
      const fs = r.w < 300 ? 11 : 12;
      text(tx('Siedetemperatur in °C', 'Boiling point in °C'), r.x, r.y + fs, { size: fs + 1, weight: 700 });
      const names = list.map((x) => x.name[lang()]);
      g.save();
      g.font = `600 ${fs}px ${t.font}`;
      const nameW = Math.min(Math.max(...names.map((s) => g.measureText(s).width)) + 8, r.w * 0.52);
      const top = r.y + fs * 2.2;
      const rowH = Math.min(34, (r.h - fs * 2.4) / list.length);
      // Negative Werte stehen links neben ihrem Balken: dafür Platz zwischen Namen und Balken lassen
      g.font = `800 ${fs}px ${t.font}`;
      const valW = list.some((x) => x.bp < 0) ? Math.max(...list.map((x) => g.measureText(fmt(x.bp, 1)).width)) + 10 : 0;
      const bx = r.x + nameW + valW;
      const vMin = Math.min(0, ...list.map((x) => x.bp)) - 5;
      const vMax = Math.max(0, ...list.map((x) => x.bp)) + 5;
      const bw = r.w - nameW - valW - 44;
      const X = (v: number) => bx + ((v - vMin) / (vMax - vMin)) * bw;
      g.strokeStyle = t.axis;
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(X(0), top - 4);
      g.lineTo(X(0), top + list.length * rowH);
      g.stroke();
      list.forEach((iso, k) => {
        const y = top + k * rowH;
        const sel = k === idx - 1;
        g.font = `${sel ? 800 : 500} ${fitSize(names[k]!, fs, sel ? 800 : 500, nameW - 6)}px ${t.font}`;
        g.fillStyle = sel ? t.text : t.muted;
        g.textAlign = 'right';
        g.textBaseline = 'middle';
        g.fillText(names[k]!, r.x + nameW - 6, y + rowH / 2);
        g.fillStyle = sel ? t.series[0]! : withAlpha(t.series[0]!, 0.3);
        const x0 = X(0);
        const x1 = X(iso.bp);
        g.fillRect(Math.min(x0, x1), y + rowH * 0.18, Math.max(2, Math.abs(x1 - x0)), rowH * 0.64);
        g.font = `${sel ? 800 : 500} ${fs}px ${t.font}`;
        g.fillStyle = sel ? t.text : t.muted;
        g.textAlign = iso.bp < 0 ? 'right' : 'left';
        g.fillText(fmt(iso.bp, 1), iso.bp < 0 ? Math.min(x0, x1) - 4 : Math.max(x0, x1) + 4, y + rowH / 2);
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
          drawFrame(task.show, 'skelett', { x: pad, y, w: W - 2 * pad, h: 110 }, false);
          y += 118;
        } else drawFrame(task.show, 'skelett', { x: W - pad - showW, y: pad + 20, w: showW, h: Math.min(200, H * 0.45) }, false);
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
        const m = mode();
        if (m === 'ueben') return drawQuiz(W, H);
        if (m === 'isomere') return drawIsomers(W, H);
        drawCompare(W, H);
      },
      destroy: () => surface.destroy(),
    };
  },
});
