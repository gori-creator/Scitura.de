import { defineSimulation, drawCard, drawImageFit, prefersReducedMotion, roundRect, Surface, TaskSheet, withAlpha, wrapLines } from '../../../sim-core';
import { atomColor, drawModelStage, drawSphere, labelColorOn, readAtomColors, TurnArea, type AtomColors, type ChemTheme } from '../../../sim-core/chem';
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
  layout: { aspect: 1.38, aspectNarrow: 0.6 },
  // Fotos: Schuh als chiraler, Tasse als achiraler Gegenstand (gleiche Fotos wie in `druck` und `binaerzahlen`)
  images: {
    schuh: 'turnschuh.webp',
    tasse: 'kaffeetasse.webp',
  },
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
    const sheet = new TaskSheet(ctx, surface, (i) => ctx.set({ qa: String(i + 1) }));
    surface.autoZoom(720, 460);
    // Ziehen dreht Bild und Spiegelbild; der Regler bleibt der Ausgangswert
    const turn = new TurnArea(surface, { yaw: 0, pitch: 0.18 });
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

    /** Kugel im Kern-Stil (Glossy 3D) mit Beschriftung */
    function ball(x: number, y: number, r: number, el: string, label: string): void {
      const g = surface.g;
      const t = th();
      const col = atomColor(colors, el);
      drawSphere(g, x, y, r, col, { dark: t.dark });
      const fs = Math.max(11, Math.min(16, (r * 1.55) / Math.max(1.6, label.length * 0.62)));
      text(label, x, y + 0.5, { size: fs, weight: 800, align: 'center', base: 'middle', color: labelColorOn(col, t) });
    }

    /** Räumliches Modell: Gruppen in Fischer-Lage, um die senkrechte Achse gedreht; mirror spiegelt am Bildschirm */
    function draw3d(m: ChiralMol, cx: number, cy: number, R: number, angle: number, mirror: boolean, tilt: number): void {
      const g = surface.g;
      const t = th();
      const f = fischerOf(m, 'a');
      const a = (angle * Math.PI) / 180;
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
        // runder Stab: dunkler Rand, heller Glanzstreifen
        const w = Math.max(4, R * 0.1 * (1 + q.z * 0.25));
        g.lineCap = 'round';
        const seg = (color: string, lw: number, d: number) => {
          g.strokeStyle = color;
          g.lineWidth = lw;
          g.beginPath();
          g.moveTo(cx - d, cy - d);
          g.lineTo(q.x - d, q.y - d);
          g.stroke();
        };
        seg(t.dark ? '#5d6878' : '#7b8697', w, 0);
        seg(t.dark ? '#8995a7' : '#aeb8c6', w * 0.62, w * 0.08);
        seg(withAlpha('#ffffff', t.dark ? 0.35 : 0.65), w * 0.2, w * 0.2);
      };
      const floor = cy + R * 1.3;
      g.save();
      for (const q of pts) {
        const r0 = R * 0.3 * q.grp.size;
        const sh = g.createRadialGradient(q.x, floor / 0.22, 0, q.x, floor / 0.22, r0 * 1.7);
        sh.addColorStop(0, t.dark ? 'rgba(0,0,0,0.4)' : 'rgba(30,41,66,0.2)');
        sh.addColorStop(1, 'rgba(0,0,0,0)');
        g.save();
        g.scale(1, 0.22);
        g.fillStyle = sh;
        g.beginPath();
        g.arc(q.x, floor / 0.22, r0 * 1.7, 0, Math.PI * 2);
        g.fill();
        g.restore();
      }
      g.restore();
      g.save();
      for (const q of back) {
        stick(q);
        ball(q.x, q.y, R * 0.33 * q.grp.size * (1 + q.z * 0.12), q.grp.el, q.grp.label);
      }
      // vordere Stäbe vor der Mittelkugel zeichnen, damit „C*“ lesbar bleibt (Kugel deckt die Stabanfänge)
      for (const q of front) stick(q);
      ball(cx, cy, R * 0.27, 'C', isChiral(m) ? 'C*' : 'C');
      for (const q of front) ball(q.x, q.y, R * 0.33 * q.grp.size * (1 + q.z * 0.12), q.grp.el, q.grp.label);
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

    /** Spiegel in leichter Schrägsicht: Rahmen, Glas mit Verlauf und Glanzstreifen */
    function drawMirror(cx: number, y0: number, y1: number, w: number): void {
      const g = surface.g;
      const t = th();
      const skew = w * 0.42;
      const quad = (d: number) => {
        g.beginPath();
        g.moveTo(cx - w / 2 + d, y0 + skew + d * 1.2);
        g.lineTo(cx + w / 2 - d, y0 + d * 1.2);
        g.lineTo(cx + w / 2 - d, y1 - skew - d * 1.2);
        g.lineTo(cx - w / 2 + d, y1 - d * 1.2);
        g.closePath();
      };
      g.save();
      g.shadowColor = t.dark ? 'rgba(0,0,0,0.6)' : 'rgba(30,41,66,0.28)';
      g.shadowBlur = 16;
      g.shadowOffsetX = 5;
      const rim = g.createLinearGradient(cx - w / 2, 0, cx + w / 2, 0);
      rim.addColorStop(0, '#8d99ab');
      rim.addColorStop(0.5, '#e4e9f0');
      rim.addColorStop(1, '#76839a');
      g.fillStyle = rim;
      quad(0);
      g.fill();
      g.restore();
      g.save();
      const glass = g.createLinearGradient(cx - w / 2, y0, cx + w / 2, y1);
      glass.addColorStop(0, '#dff0fb');
      glass.addColorStop(0.45, '#a9c9e2');
      glass.addColorStop(1, '#7fa5c6');
      g.fillStyle = glass;
      quad(w * 0.12);
      g.fill();
      g.clip();
      g.strokeStyle = 'rgba(255,255,255,0.6)';
      for (const [q, lw] of [[0.3, 0.32], [0.38, 0.1], [0.72, 0.18]] as const) {
        const y = y0 + (y1 - y0) * q;
        g.lineWidth = w * lw;
        g.beginPath();
        g.moveTo(cx - w, y + w * 1.5);
        g.lineTo(cx + w, y - w * 1.5);
        g.stroke();
      }
      g.restore();
    }

    /** Alltagsvergleich: Gegenstand und sein Spiegelbild, dazwischen eine Spiegellinie */
    function drawEveryday(r: Box, chiral: boolean): void {
      const g = surface.g;
      const t = th();
      const im = ctx.images.get(chiral ? 'schuh' : 'tasse') as (CanvasImageSource & { width: number; height: number }) | null;
      const half = (r.w - 14) / 2;
      const boxH = Math.min(r.h, half * 0.8);
      const y = r.y + (r.h - boxH) / 2;
      const cx = r.x + r.w / 2;
      for (const mir of [false, true]) {
        g.save();
        if (mir) {
          g.translate(2 * cx, 0);
          g.scale(-1, 1);
        }
        const b = { x: r.x, y, w: half, h: boxH };
        if (im && im.width > 0) drawImageFit(g, im, b);
        else {
          // gezeichnete Ersatzgrafik: Sohle eines Schuhs bzw. Tasse von der Seite
          g.fillStyle = withAlpha(t.series[0]!, 0.55);
          g.beginPath();
          if (chiral) {
            g.ellipse(b.x + b.w * 0.42, b.y + b.h * 0.3, b.w * 0.17, b.h * 0.28, -0.25, 0, Math.PI * 2);
            g.ellipse(b.x + b.w * 0.56, b.y + b.h * 0.78, b.w * 0.12, b.h * 0.18, 0, 0, Math.PI * 2);
          } else roundRect(g, b.x + b.w * 0.25, b.y + b.h * 0.2, b.w * 0.45, b.h * 0.6, 8);
          g.fill();
        }
        g.restore();
      }
      g.save();
      g.strokeStyle = withAlpha(t.muted, 0.7);
      g.lineWidth = 1.5;
      g.setLineDash([5, 4]);
      g.beginPath();
      g.moveTo(cx, y);
      g.lineTo(cx, y + boxH);
      g.stroke();
      g.restore();
    }

    function drawSpace(W: number, H: number): void {
      const t = th();
      const { narrow, pad, gap, inner } = frame(W);
      const m = mol();
      const angle = (p.rot + spin + (turn.yaw * 180) / Math.PI) % 360;
      const chiral = isChiral(m);
      const hero: Box = { x: pad, y: pad, w: W - 2 * pad, h: narrow ? H * 0.48 : H * 0.6 };
      drawModelStage(surface.g, hero, t, t.series[0]!);
      turn.area = hero;
      const fsN = narrow ? 14 : 20;
      const half = hero.w / 2 - (narrow ? 26 : 50);
      const names = chiral ? [m.forms[0][lang()], m.forms[1][lang()]] : [m.name[lang()], m.name[lang()]];
      const size = Math.min(...names.map((n) => fitSize(n, fsN, 800, half)));
      const lx = hero.x + hero.w * 0.25;
      const rx = hero.x + hero.w * 0.75;
      text(tx('Bild', 'Image'), lx, hero.y + (narrow ? 20 : 26), { size: 13, weight: 600, align: 'center', color: t.muted });
      text(tx('Spiegelbild', 'Mirror image'), rx, hero.y + (narrow ? 20 : 26), { size: 13, weight: 600, align: 'center', color: t.muted });
      names.forEach((n, k) => text(n, k ? rx : lx, hero.y + (narrow ? 39 : 50), { size, weight: 800, align: 'center', color: t.series[0] }));
      const top = hero.y + (narrow ? 48 : 60);
      const areaH = hero.y + hero.h - top - (narrow ? 22 : 18);
      const R = Math.min(areaH / 2.75, (hero.w / 4) / (narrow ? 1.38 : 1.5));
      const cy = top + areaH * 0.46;
      drawMirror(hero.x + hero.w / 2, hero.y + 14, hero.y + hero.h - 14, narrow ? 13 : 26);
      draw3d(m, lx, cy, R, angle, false, turn.pitch);
      draw3d(m, rx, cy, R, angle, true, turn.pitch);
      if (!turn.used) text(tx('Ziehen zum Drehen', 'Drag to rotate'), hero.x + 14, hero.y + hero.h - 10, { size: 12, weight: 550, color: t.muted });

      const y0 = hero.y + hero.h + gap;
      const rest = H - pad - y0;
      const fs = narrow ? 13 : 14;
      const a: Box = { x: pad, y: y0, w: narrow ? hero.w : (hero.w - gap) * 0.6, h: narrow ? rest * 0.52 : rest };
      const accent = chiral ? t.series[0]! : t.series[2]!;
      drawCard(surface.g, a, t, accent);
      const x = a.x + inner;
      text(chiral ? tx('Chiral', 'Chiral') : tx('Achiral', 'Achiral'), x, a.y + (narrow ? 27 : 32), { size: narrow ? 18 : 22, weight: 800, color: accent });
      const verdictText = chiral
        ? tx('Bild und Spiegelbild lassen sich durch Drehen nicht zur Deckung bringen. Es sind zwei verschiedene Stoffe, Enantiomere. Das C-Atom mit vier verschiedenen Gruppen (C*) ist das Stereozentrum.', 'Image and mirror image cannot be superimposed by rotating. They are two different substances, enantiomers. The carbon atom with four different groups (C*) is the stereocentre.')
        : tx('Zwei Gruppen sind gleich. Dreht man das Spiegelbild passend, ist es deckungsgleich mit dem Bild – es ist dasselbe Molekül.', 'Two groups are identical. Rotated suitably, the mirror image can be superimposed on the image – it is the same molecule.');
      let y = para(verdictText, x, a.y + (narrow ? 48 : 57), a.w - 2 * inner, fs);
      if (!narrow) para(m.info[lang()], x, y + 5, a.w - 2 * inner, 13, { color: t.muted });

      const b: Box = narrow ? { x: pad, y: a.y + a.h + gap, w: hero.w, h: rest - a.h - gap } : { x: a.x + a.w + gap, y: y0, w: hero.w - a.w - gap, h: rest };
      drawCard(surface.g, b, t);
      const say = chiral ? tx('Wie rechter und linker Schuh: Sie passen nie aufeinander.', 'Like a right and a left shoe: they never match.') : tx('Wie eine Tasse: Gedreht gleicht sie ihrem Spiegelbild.', 'Like a cup: rotated, it equals its mirror image.');
      if (narrow) {
        const pw = b.w * 0.46;
        drawEveryday({ x: b.x + 12, y: b.y + 8, w: pw - 12, h: b.h - 16 }, chiral);
        para(say, b.x + pw + 12, b.y + b.h / 2 - 22, b.w - pw - 24, 13, { weight: 600 });
      } else {
        drawEveryday({ x: b.x + 16, y: b.y + 8, w: b.w - 32, h: b.h - 60 }, chiral);
        para(say, b.x + inner, b.y + b.h - 34, b.w - 2 * inner, 13, { weight: 600 });
      }
    }

    /* -------------------------------------------------------------- */
    /* Fischer-Projektion                                             */
    /* -------------------------------------------------------------- */

    function drawFischerView(W: number, H: number): void {
      const t = th();
      const { narrow, pad, gap, inner } = frame(W);
      const m = mol();
      const fm = form();
      // Oben: Modell (nur breit), Keilstrichformel und Fischer-Projektion in derselben Lage
      const n = narrow ? 2 : 3;
      const cw = (W - 2 * pad - gap * (n - 1)) / n;
      const ch = narrow ? H * 0.36 : H * 0.54;
      const titles = [tx('Modell', 'Model'), tx('Keilstrichformel', 'Wedge-dash formula'), tx('Fischer-Projektion', 'Fischer projection')].slice(3 - n);
      titles.forEach((title, k) => {
        const c: Box = { x: pad + k * (cw + gap), y: pad, w: cw, h: ch };
        if (k === 0 && !narrow) drawModelStage(surface.g, c, t, t.series[0]!);
        else drawCard(surface.g, c, t);
        text(title, c.x + cw / 2, c.y + 25, { size: fitSize(title, 15, 700, cw - 16), weight: 700, align: 'center', color: t.muted });
        const cx = c.x + cw / 2;
        const cy = c.y + 30 + (ch - 36) / 2;
        const L0 = Math.min((ch - 40) * 0.36, cw * (narrow ? 0.24 : 0.27));
        const kind = k + 3 - n;
        if (kind === 0) draw3d(m, cx, cy, Math.min((ch - 40) / 2.75, cw / 2.9), 0, fm === 'b', 0.12);
        else if (kind === 1) drawWedge(m, fm, cx, cy, L0);
        else drawFischer(m, fm, cx, cy, L0, { ranks: true, arrow: true });
      });

      // Unten: Bestimmung von R/S und D/L
      const y0 = pad + ch + gap;
      const rest = H - pad - y0;
      const a: Box = { x: pad, y: y0, w: narrow ? W - 2 * pad : (W - 2 * pad - gap) * 0.56, h: narrow ? rest * 0.56 : rest };
      drawCard(surface.g, a, t, t.series[0]!);
      const conf = cip(m, fm);
      const d = dl(m, fm);
      const fr = fischerRule(m, fm);
      const fs = narrow ? 13 : 14;
      const x0 = a.x + inner;
      const badge = conf ? (narrow ? 44 : 56) : 0;
      const colW = a.w - 2 * inner;
      const name = m.forms[fm === 'a' ? 0 : 1][lang()];
      text(name, x0, a.y + (narrow ? 27 : 34), { size: fitSize(name, narrow ? 18 : 22, 800, colW - badge - 8), weight: 800, color: t.series[0] });
      if (conf) {
        // Ergebnis als große Marke
        const bx = a.x + a.w - inner - badge / 2;
        const by = a.y + (narrow ? 12 : 16) + badge / 2;
        drawSphere(surface.g, bx, by, badge / 2, t.series[0]!, { dark: t.dark });
        text(conf, bx, by + 1, { size: badge * 0.52, weight: 800, align: 'center', base: 'middle', color: labelColorOn(t.series[0]!, t) });
      }
      const rows: [string, string][] = [];
      if (conf && fr) {
        rows.push([tx('Rangfolge', 'Priorities'), m.priority.map((k) => GROUPS[k]!.label).join(' > ')]);
        rows.push([tx('Drehsinn 1→2→3', 'Sense 1→2→3'), fr.clockwise ? tx('rechtsherum', 'clockwise') : tx('linksherum', 'anticlockwise')]);
        rows.push([tx('Rang 4 steht', 'Rank 4 is'), fr.lowestHorizontal ? tx('vorn → umkehren', 'front → reverse') : tx('hinten', 'back')]);
        rows.push([tx('Konfiguration', 'Configuration'), conf]);
      } else rows.push([tx('Stereozentrum', 'Stereocentre'), tx('keines (zwei gleiche Gruppen)', 'none (two identical groups)')]);
      if (d) rows.push(['D/L', `${d} (${GROUPS[m.dlGroup!]!.label} ${d === 'D' ? tx('rechts', 'right') : tx('links', 'left')})`]);
      const top = a.y + (narrow ? 54 : 84);
      const step = Math.min(narrow ? 24 : 29, (a.y + a.h - 14 - top) / Math.max(1, rows.length - 1));
      const keyW = colW * 0.4;
      rows.forEach(([k, v], i) => {
        const y = top + i * step;
        text(k, x0, y, { size: fitSize(k, fs, 500, keyW - 6), weight: 500, color: t.muted });
        const room = colW - keyW - (y - 10 < a.y + 16 + badge ? badge + 8 : 0);
        text(v, x0 + keyW, y, { size: fitSize(v, fs + 0.5, 700, room), weight: 700 });
      });

      if (!conf) para(m.info[lang()], x0, top + 28, colW, fs);

      const b: Box = narrow ? { x: pad, y: a.y + a.h + gap, w: a.w, h: rest - a.h - gap } : { x: a.x + a.w + gap, y: y0, w: W - 2 * pad - a.w - gap, h: rest };
      drawCard(surface.g, b, t);
      let y = b.y + (narrow ? 23 : 30);
      if (!narrow) {
        text(tx('Regeln', 'Rules'), b.x + inner, y, { size: 16, weight: 800 });
        y += 25;
      }
      const notes = [
        tx('Die Kohlenstoffkette steht senkrecht, das am höchsten oxidierte C-Atom oben.', 'The carbon chain is vertical, with the most oxidised carbon atom at the top.'),
        tx('Senkrecht = hinten, waagerecht = vorn.', 'Vertical = back, horizontal = front.'),
        tx('R/S und D/L sind verschiedene Systeme. Sie hängen nicht von der Drehrichtung des Lichts (+/−) ab.', 'R/S and D/L are different systems. They do not depend on the direction in which light is rotated (+/−).'),
      ];
      if (narrow) para(notes.join(' '), b.x + inner, y, b.w - 2 * inner, 12.5);
      else for (const n0 of notes) y = para(n0, b.x + inner, y, b.w - 2 * inner, 13.5) + 5;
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
              drawFischer(molById(task.show!.mol), task.show!.form, r.x + r.w / 2, r.y + r.h / 2, Math.min(70, r.w * 0.25, r.h * 0.34), {});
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
        if (changed.has('rot')) {
          spin = 0;
          turn.yaw = 0;
        }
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
        if (mode() !== 'ueben') sheet.leave();
        turn.area = null;
        const m = mode();
        if (m === 'ueben') return drawQuiz(W, H);
        if (m === 'fischer') return drawFischerView(W, H);
        drawSpace(W, H);
      },
      destroy: () => surface.destroy(),
    };
  },
});
