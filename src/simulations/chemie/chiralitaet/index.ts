import { defineSimulation, prefersReducedMotion, Surface, withAlpha } from '../../../sim-core';
import { atomColor, lightness, mixColor, readAtomColors, type AtomColors, type ChemTheme } from '../../../sim-core/chem';
import { checkTask, cip, DIR, dl, fischerOf, fischerRule, GROUPS, isChiral, molById, MOLS, SLOTS, taskFor, type ChiralMol, type ChiTask, type Slot } from './model';

const L = (de: string, en: string) => ({ de, en });

type Mode = 'raum' | 'fischer' | 'ueben';

/**
 * Chiralität und Fischer-Projektion: drehbares Modell eines Stereozentrums
 * mit Spiegelbild, Fischer-Projektion und Keilstrichformel, R/S nach CIP und
 * D/L; Aufgaben.
 */
export default defineSimulation({
  id: 'chiralitaet',
  layout: { aspect: 1.55, aspectNarrow: 0.62 },
  animated: true,
  animatedIf: (v) => v.mode === 'raum' && !!v.dr,
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'raum', label: L('Bild und Spiegelbild', 'Image and mirror image') },
        { value: 'fischer', label: L('Fischer-Projektion und R/S', 'Fischer projection and R/S') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'raum',
    },
    {
      key: 'mol',
      type: 'choice',
      label: L('Molekül', 'Molecule'),
      options: MOLS.map((m) => ({ value: m.id, label: m.name })),
      default: 'milch',
      visibleIf: (v) => v.mode !== 'ueben',
    },
    {
      key: 'form',
      type: 'choice',
      label: L('Form', 'Form'),
      options: [
        { value: 'a', label: L('Form 1', 'Form 1') },
        { value: 'b', label: L('Form 2 (Spiegelbild)', 'Form 2 (mirror image)') },
      ],
      default: 'a',
      visibleIf: (v) => v.mode === 'fischer',
    },
    { key: 'rot', type: 'number', label: L('Drehwinkel in °', 'Rotation angle in °'), min: 0, max: 360, step: 5, default: 25, visibleIf: (v) => v.mode === 'raum' },
    { key: 'dr', type: 'boolean', label: L('Langsam drehen', 'Rotate slowly'), default: false, visibleIf: (v) => v.mode === 'raum' },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 12, placeholder: L('eine Zahl', 'a number'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  actions: [
    { id: 'nextMol', label: L('Nächstes Molekül', 'Next molecule'), primary: true, visibleIf: (v) => v.mode !== 'ueben' },
    { id: 'swap', label: L('Links und rechts tauschen', 'Swap left and right'), visibleIf: (v) => v.mode === 'fischer' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'next', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'raum'
      ? L('Drehe das Molekül. Lässt es sich mit seinem Spiegelbild zur Deckung bringen? Wenn nicht, ist es chiral.', 'Rotate the molecule. Can it be superimposed on its mirror image? If not, it is chiral.')
      : v.mode === 'fischer'
        ? L('Senkrechte Bindungen zeigen nach hinten, waagerechte nach vorn. Die Zahlen sind die Rangfolge nach den CIP-Regeln.', 'Vertical bonds point backwards, horizontal ones forwards. The numbers are the priorities according to the CIP rules.')
        : L('Bei Auswahlaufgaben gibst du die Nummer der richtigen Antwort ein.', 'For choice tasks, enter the number of the right answer.'),
  readouts: [{ key: 'conf', label: L('Konfiguration', 'Configuration') }],
  presets: [
    { id: 'milch', label: L('Milchsäure und Spiegelbild', 'Lactic acid and mirror image'), values: { mode: 'raum', mol: 'milch', rot: 25 } },
    { id: 'achiral', label: L('Achiral: Propan-2-ol', 'Achiral: propan-2-ol'), values: { mode: 'raum', mol: 'propanol', rot: 25 } },
    { id: 'glycer', label: L('D-Glycerinaldehyd (R)', 'D-glyceraldehyde (R)'), values: { mode: 'fischer', mol: 'glycerin', form: 'a' } },
    { id: 'alanin', label: L('L-Alanin (S)', 'L-alanine (S)'), values: { mode: 'fischer', mol: 'alanin', form: 'a' } },
    { id: 'quiz', label: L('Üben', 'Practice'), values: { mode: 'ueben', qn: 1, qa: '' } },
  ],
  strings: {
    de: {
      canvas: 'Chiralität',
      canvasSpace: 'Räumliches Modell eines Moleküls mit Stereozentrum und sein Spiegelbild, getrennt durch einen Spiegel',
      canvasFischer: 'Fischer-Projektion und Keilstrichformel mit Rangfolge der Gruppen, Drehsinn und Konfiguration',
      canvasQuiz: 'Übungsaufgabe zur Chiralität',
    },
    en: {
      canvas: 'Chirality',
      canvasSpace: 'Three-dimensional model of a molecule with a stereocentre and its mirror image, separated by a mirror',
      canvasFischer: 'Fischer projection and wedge-dash formula with priorities of the groups, direction and configuration',
      canvasQuiz: 'Practice task on chirality',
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
    let spin = 0;

    let task: ChiTask = taskFor(1);
    let verdict: boolean | null = null;
    let tries = 0;
    let badInput = false;
    let score = { right: 0, all: 0 };

    const mol = () => molById(p.mol);
    const form = () => (p.form === 'b' ? 'b' : 'a') as 'a' | 'b';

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

    /** Kugel mit Verlauf und Beschriftung */
    function ball(x: number, y: number, r: number, el: string, label: string): void {
      const g = surface.g;
      const t = th();
      const col = atomColor(colors, el);
      const grad = g.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.1, x, y, r);
      grad.addColorStop(0, mixColor(col, '#ffffff', 0.45));
      grad.addColorStop(1, mixColor(col, '#000000', 0.15));
      g.fillStyle = grad;
      g.beginPath();
      g.arc(x, y, r, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = withAlpha(t.text, 0.35);
      g.lineWidth = 1;
      g.stroke();
      const fs = Math.max(9, Math.min(16, (r * 1.7) / Math.max(1.6, label.length * 0.62)));
      text(label, x, y + 0.5, { size: fs, weight: 800, align: 'center', base: 'middle', color: lightness(col) > 0.55 ? '#1b1b1b' : '#ffffff' });
    }

    /** Räumliches Modell: Gruppen in Fischer-Lage, um die senkrechte Achse gedreht; mirror spiegelt am Bildschirm */
    function draw3d(m: ChiralMol, cx: number, cy: number, R: number, angle: number, mirror: boolean): void {
      const g = surface.g;
      const t = th();
      const f = fischerOf(m, 'a');
      const a = (angle * Math.PI) / 180;
      const tilt = 0.32;
      const pts = SLOTS.map((s) => {
        const [x0, y0, z0] = DIR[s];
        const x1 = x0 * Math.cos(a) + z0 * Math.sin(a);
        const z1 = -x0 * Math.sin(a) + z0 * Math.cos(a);
        const y2 = y0 * Math.cos(tilt) - z1 * Math.sin(tilt);
        const z2 = y0 * Math.sin(tilt) + z1 * Math.cos(tilt);
        const k = 1 + z2 * 0.12;
        return { s, x: cx + (mirror ? -x1 : x1) * R * k, y: cy - y2 * R * k, z: z2, grp: GROUPS[f[s]]! };
      });
      const back = pts.filter((q) => q.z < 0).sort((u, v) => u.z - v.z);
      const front = pts.filter((q) => q.z >= 0).sort((u, v) => u.z - v.z);
      const stick = (q: (typeof pts)[number]) => {
        g.strokeStyle = withAlpha(t.text, 0.55 + q.z * 0.3);
        g.lineWidth = Math.max(3, R * 0.07 * (1 + q.z * 0.3));
        g.lineCap = 'round';
        g.beginPath();
        g.moveTo(cx, cy);
        g.lineTo(q.x, q.y);
        g.stroke();
      };
      g.save();
      for (const q of back) {
        stick(q);
        ball(q.x, q.y, R * 0.27 * q.grp.size * (1 + q.z * 0.12), q.grp.el, q.grp.label);
      }
      ball(cx, cy, R * 0.24, 'C', isChiral(m) ? 'C*' : 'C');
      for (const q of front) {
        stick(q);
        ball(q.x, q.y, R * 0.27 * q.grp.size * (1 + q.z * 0.12), q.grp.el, q.grp.label);
      }
      g.restore();
    }

    /** Fischer-Projektion: Kreuz, Gruppen an den Enden, optional Rangzahlen und Drehpfeil */
    function drawFischer(m: ChiralMol, fm: 'a' | 'b', cx: number, cy: number, L0: number, o: { ranks?: boolean; arrow?: boolean } = {}): void {
      const g = surface.g;
      const t = th();
      const f = fischerOf(m, fm);
      const P: Record<Slot, [number, number]> = { top: [0, -1], bottom: [0, 1], left: [-1, 0], right: [1, 0] };
      const fs = Math.max(11, Math.min(18, L0 * 0.3));
      g.save();
      g.strokeStyle = t.text;
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(cx, cy - L0);
      g.lineTo(cx, cy + L0);
      g.moveTo(cx - L0, cy);
      g.lineTo(cx + L0, cy);
      g.stroke();
      g.restore();
      for (const s of SLOTS) {
        const [dx, dy] = P[s];
        const gp = GROUPS[f[s]]!;
        const x = cx + dx * (L0 + fs * (dx !== 0 ? 0.3 + gp.label.length * 0.3 : 0));
        const y = cy + dy * (L0 + (dy !== 0 ? fs * 0.75 : 0));
        text(gp.label, x, y, { size: fs, weight: 700, align: dx < 0 ? 'right' : dx > 0 ? 'left' : 'center', base: 'middle', color: atomColor(colors, gp.el === 'C' || gp.el === 'H' ? 'C' : gp.el) === atomColor(colors, 'C') ? t.text : atomColor(colors, gp.el) });
        if (o.ranks && m.priority.length === 4) {
          const rank = m.priority.indexOf(f[s]) + 1;
          const bx = cx + dx * L0 * 0.78 + (dx === 0 ? fs * 0.85 : 0);
          const by = cy + dy * L0 * 0.78 + (dy === 0 ? -fs * 0.85 : 0);
          const g2 = surface.g;
          g2.fillStyle = t.series[1]!;
          g2.beginPath();
          g2.arc(bx, by, fs * 0.62, 0, Math.PI * 2);
          g2.fill();
          text(String(rank), bx, by + 0.5, { size: fs * 0.8, weight: 800, align: 'center', base: 'middle', color: t.bg });
        }
      }
      if (o.arrow) {
        const fr = fischerRule(m, fm);
        if (fr) {
          const slotOf = (gName: string) => SLOTS.find((s) => f[s] === gName)!;
          const ang = (s: Slot) => Math.atan2(P[s][1], P[s][0]);
          const a1 = ang(slotOf(m.priority[0]!));
          const a3 = ang(slotOf(m.priority[2]!));
          const r = L0 * 0.32;
          g.save();
          g.strokeStyle = t.series[0]!;
          g.lineWidth = 2.2;
          g.beginPath();
          g.arc(cx, cy, r, a1, a3, !fr.clockwise);
          g.stroke();
          const dir = fr.clockwise ? 1 : -1;
          const hx = cx + r * Math.cos(a3);
          const hy = cy + r * Math.sin(a3);
          const tx2 = -Math.sin(a3) * dir;
          const ty2 = Math.cos(a3) * dir;
          g.fillStyle = t.series[0]!;
          g.beginPath();
          g.moveTo(hx + tx2 * 7, hy + ty2 * 7);
          g.lineTo(hx - tx2 * 3 + Math.cos(a3) * 5, hy - ty2 * 3 + Math.sin(a3) * 5);
          g.lineTo(hx - tx2 * 3 - Math.cos(a3) * 5, hy - ty2 * 3 - Math.sin(a3) * 5);
          g.closePath();
          g.fill();
          g.restore();
        }
      }
    }

    /** Keilstrichformel: senkrechte Gruppen gestrichelt (hinten), waagerechte als Keil (vorn) */
    function drawWedge(m: ChiralMol, fm: 'a' | 'b', cx: number, cy: number, L0: number): void {
      const g = surface.g;
      const t = th();
      const f = fischerOf(m, fm);
      const fs = Math.max(11, Math.min(18, L0 * 0.3));
      const ends: Record<Slot, [number, number]> = { top: [0, -1], bottom: [0, 1], left: [-0.94, 0.34], right: [0.94, 0.34] };
      g.save();
      g.fillStyle = t.text;
      g.strokeStyle = t.text;
      for (const s of SLOTS) {
        const [dx, dy] = ends[s];
        const ex = cx + dx * L0;
        const ey = cy + dy * L0;
        const nx = -dy;
        const ny = dx;
        const w = L0 * 0.11;
        if (s === 'left' || s === 'right') {
          g.beginPath();
          g.moveTo(cx, cy);
          g.lineTo(ex + nx * w, ey + ny * w);
          g.lineTo(ex - nx * w, ey - ny * w);
          g.closePath();
          g.fill();
        } else {
          g.lineWidth = 1.6;
          for (let k = 1; k <= 7; k++) {
            const q = k / 7;
            const px = cx + dx * L0 * q;
            const py = cy + dy * L0 * q;
            g.beginPath();
            g.moveTo(px + nx * w * q, py + ny * w * q);
            g.lineTo(px - nx * w * q, py - ny * w * q);
            g.stroke();
          }
        }
        const gp = GROUPS[f[s]]!;
        const lx = cx + dx * (L0 + fs * (s === 'left' || s === 'right' ? 0.4 : 0.8));
        const ly = cy + dy * (L0 + fs * 0.8);
        text(gp.label, lx, ly, { size: fs, weight: 700, align: s === 'left' ? 'right' : s === 'right' ? 'left' : 'center', base: 'middle' });
      }
      g.restore();
      g.fillStyle = t.bg;
      g.beginPath();
      g.arc(cx, cy, fs * 0.55, 0, Math.PI * 2);
      g.fill();
      text('C', cx, cy, { size: fs, weight: 700, align: 'center', base: 'middle', color: t.text });
    }

    /* -------------------------------------------------------------- */
    /* Bild und Spiegelbild                                           */
    /* -------------------------------------------------------------- */

    function drawSpace(W: number, H: number): void {
      const g = surface.g;
      const t = th();
      const narrow = W < 600;
      const pad = narrow ? 12 : 20;
      const m = mol();
      const angle = (p.rot + spin) % 360;
      const top = pad + 20;
      const areaH = narrow ? H * 0.46 : H * 0.62;
      const R = Math.min(areaH * 0.3, W * (narrow ? 0.17 : 0.12));
      const cy = top + areaH / 2;
      const lx = W * 0.27;
      const rx = W * 0.73;
      text(tx('Bild', 'Image'), lx, pad + 12, { size: narrow ? 12 : 13, weight: 700, align: 'center', color: t.muted });
      text(tx('Spiegelbild', 'Mirror image'), rx, pad + 12, { size: narrow ? 12 : 13, weight: 700, align: 'center', color: t.muted });
      // Spiegel
      g.save();
      g.fillStyle = withAlpha(t.series[4] ?? t.series[0]!, 0.12);
      g.fillRect(W / 2 - 3, top, 6, areaH);
      g.strokeStyle = withAlpha(t.series[4] ?? t.series[0]!, 0.6);
      g.lineWidth = 1.5;
      g.beginPath();
      g.moveTo(W / 2, top);
      g.lineTo(W / 2, top + areaH);
      g.stroke();
      g.restore();
      draw3d(m, lx, cy, R, angle, false);
      draw3d(m, rx, cy, R, -angle, true);
      const chiral = isChiral(m);
      let y = top + areaH + (narrow ? 22 : 28);
      const fs = narrow ? 12.5 : 14;
      const both = `${m.forms[0][lang()]}  ·  ${m.forms[1][lang()]}`;
      const head = chiral && fitSize(both, narrow ? 15 : 18, 800, W - 2 * pad) >= (narrow ? 13 : 15) ? both : m.name[lang()];
      text(head, W / 2, y, { size: fitSize(head, narrow ? 15 : 18, 800, W - 2 * pad), weight: 800, align: 'center', color: t.series[0] });
      y += narrow ? 22 : 28;
      const verdictText = chiral
        ? tx('Chiral: Bild und Spiegelbild lassen sich durch Drehen nicht zur Deckung bringen. Es sind zwei verschiedene Stoffe, Enantiomere. Das C-Atom mit vier verschiedenen Gruppen (C*) ist das Stereozentrum.', 'Chiral: image and mirror image cannot be superimposed by rotating. They are two different substances, enantiomers. The carbon atom with four different groups (C*) is the stereocentre.')
        : tx('Achiral: Zwei Gruppen sind gleich. Dreht man das Spiegelbild passend, ist es deckungsgleich mit dem Bild – es ist dasselbe Molekül.', 'Achiral: two groups are identical. Rotated suitably, the mirror image can be superimposed on the image – it is the same molecule.');
      g.font = `600 ${Math.max(11, fs)}px ${t.font}`;
      g.fillStyle = chiral ? t.text : t.series[2]!;
      g.textAlign = 'left';
      g.textBaseline = 'alphabetic';
      const maxW = Math.min(W - 2 * pad, 640);
      y = wrapText(verdictText, (W - maxW) / 2, y, maxW, fs * 1.4);
      g.font = `500 ${Math.max(11, fs - 1)}px ${t.font}`;
      g.fillStyle = t.muted;
      wrapText(m.info[lang()], (W - maxW) / 2, y + 4, maxW, (fs - 1) * 1.4, H - 6);
    }

    /* -------------------------------------------------------------- */
    /* Fischer-Projektion                                             */
    /* -------------------------------------------------------------- */

    function drawFischerView(W: number, H: number): void {
      const g = surface.g;
      const t = th();
      const narrow = W < 600;
      const pad = narrow ? 12 : 20;
      const m = mol();
      const fm = form();
      const areaH = narrow ? H * 0.34 : H * 0.58;
      const L0 = narrow ? Math.min(areaH * 0.32, W * 0.13) : Math.min(areaH * 0.32, W * 0.085, 90);
      const cy = pad + 24 + areaH / 2;
      const c1 = narrow ? W * 0.25 : W * 0.17;
      const c2 = narrow ? W * 0.75 : W * 0.46;
      text(tx('Fischer-Projektion', 'Fischer projection'), c1, pad + 12, { size: narrow ? 12 : 13, weight: 700, align: 'center', color: t.muted });
      text(tx('Keilstrichformel', 'Wedge-dash formula'), c2, pad + 12, { size: narrow ? 12 : 13, weight: 700, align: 'center', color: t.muted });
      drawFischer(m, fm, c1, cy, L0, { ranks: true, arrow: true });
      if (!narrow) text('=', (c1 + c2) / 2, cy, { size: 20, weight: 700, align: 'center', base: 'middle', color: t.muted });
      drawWedge(m, fm, c2, cy, L0);
      // Erklärung
      const fs = narrow ? 12.5 : 14;
      const x0 = narrow ? pad : W * 0.63;
      const colW = narrow ? W - 2 * pad : W - pad - x0;
      let y = narrow ? pad + 24 + areaH + 26 : pad + 30;
      const name = m.forms[fm === 'a' ? 0 : 1][lang()];
      text(name, x0, y, { size: fitSize(name, narrow ? 17 : 19, 800, colW), weight: 800, color: t.series[0] });
      y += fs * 2;
      const conf = cip(m, fm);
      const d = dl(m, fm);
      const fr = fischerRule(m, fm);
      const rows: [string, string][] = [];
      if (conf && fr) {
        rows.push([tx('Rangfolge', 'Priorities'), m.priority.map((k) => GROUPS[k]!.label).join(' > ')]);
        rows.push([tx('Drehsinn 1→2→3', 'Sense 1→2→3'), fr.clockwise ? tx('rechtsherum', 'clockwise') : tx('linksherum', 'anticlockwise')]);
        rows.push([tx('Rang 4 steht', 'Rank 4 is'), fr.lowestHorizontal ? tx('vorn → umkehren', 'front → reverse') : tx('hinten', 'back')]);
        rows.push([tx('Konfiguration', 'Configuration'), conf]);
      } else rows.push([tx('Stereozentrum', 'Stereocentre'), tx('keines (zwei gleiche Gruppen)', 'none (two identical groups)')]);
      if (d) rows.push(['D/L', `${d} (${GROUPS[m.dlGroup!]!.label} ${d === 'D' ? tx('rechts', 'right') : tx('links', 'left')})`]);
      const keyW = narrow ? colW * 0.42 : colW * 0.46;
      for (const [k, v] of rows) {
        text(k, x0, y, { size: fitSize(k, fs - 1, 500, keyW - 6), weight: 500, color: t.muted });
        const vs = k === tx('Konfiguration', 'Configuration') ? fs + 4 : fs;
        // Passt der Wert nicht neben den Namen, steht er eingerückt in der nächsten Zeile
        const vSplit = fitSize(v, vs, 800, colW - keyW) < Math.min(vs, 12);
        if (vSplit) y += fs * 1.3;
        const vx = vSplit ? x0 + 12 : x0 + keyW;
        text(v, vx, y, { size: fitSize(v, vs, 800, x0 + colW - vx), weight: 800, color: k === tx('Konfiguration', 'Configuration') ? t.series[0] : t.text });
        y += fs * 1.55;
      }
      g.font = `500 ${Math.max(11, fs - 1)}px ${t.font}`;
      g.fillStyle = t.text;
      g.textAlign = 'left';
      g.textBaseline = 'alphabetic';
      const note = tx('Regeln: Die Kohlenstoffkette steht senkrecht, das am höchsten oxidierte C-Atom oben. Senkrecht = hinten, waagerecht = vorn. R/S und D/L sind verschiedene Systeme und hängen nicht von der Drehrichtung des Lichts (+/−) ab.', 'Rules: the carbon chain is vertical, with the most oxidised carbon atom at the top. Vertical = back, horizontal = front. R/S and D/L are different systems and do not depend on the direction in which light is rotated (+/−).');
      const ny = narrow ? y + 2 : Math.max(y + 6, pad + 24 + areaH + 30);
      wrapText(note, narrow ? pad : pad, ny, narrow ? colW : W - 2 * pad, (fs - 1) * 1.4, H - 6);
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
      g.font = `600 ${Math.max(11, fs)}px ${t.font}`;
      g.fillStyle = t.text;
      y = wrapText(task.text[lang()], pad, y, maxW, fs * 1.35) + 4;
      if (task.show) {
        const sm = molById(task.show.mol);
        if (narrow) {
          drawFischer(sm, task.show.form, W / 2, y + 62, 40, {});
          y += 132;
        } else drawFischer(sm, task.show.form, W - pad - showW / 2, pad + 40 + Math.min(110, H * 0.25), Math.min(70, showW * 0.25), {});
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
      const m = mode();
      if (m === 'ueben') return ctx.readout('conf', null);
      const mm = mol();
      const fm = m === 'fischer' ? form() : 'a';
      const c = cip(mm, fm);
      const d = dl(mm, fm);
      ctx.readout('conf', c ? `${c}${d ? ` · ${d}` : ''}` : tx('achiral', 'achiral'));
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
        if (changed.has('rot')) spin = 0;
        const m = mode();
        surface.canvas.setAttribute('aria-label', ctx.t(m === 'raum' ? 'canvasSpace' : m === 'fischer' ? 'canvasFischer' : 'canvasQuiz'));
        updateReadouts();
        if (m === 'raum' && p.dr && !prefersReducedMotion()) ctx.clock.play();
        else ctx.clock.pause();
      },
      action(id) {
        if (id === 'nextMol') {
          const k = MOLS.findIndex((x) => x.id === mol().id);
          ctx.set({ mol: MOLS[(k + 1) % MOLS.length]!.id });
          return;
        }
        if (id === 'swap') {
          ctx.set({ form: form() === 'a' ? 'b' : 'a' });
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
        if (mode() !== 'raum' || !p.dr) {
          ctx.clock.pause();
          return;
        }
        spin = (spin + Math.min(dt, 0.1) * 30) % 360;
      },
      render() {
        const W = surface.width;
        const H = surface.height;
        colors = readAtomColors(surface.canvas);
        surface.begin();
        const m = mode();
        if (m === 'ueben') return drawQuiz(W, H);
        if (m === 'fischer') return drawFischerView(W, H);
        drawSpace(W, H);
      },
      destroy: () => surface.destroy(),
    };
  },
});
