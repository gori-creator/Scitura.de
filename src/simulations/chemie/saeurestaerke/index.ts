import { defineSimulation, drawCard, Plot, prefersReducedMotion, roundRect, Surface, TaskSheet, withAlpha, type Rect } from '../../../sim-core';
import { atomColor, drawModelStage, drawMolecule3D, drawSphere, readAtomColors, type AtomColors, type ChemTheme, type Molecule3D, type ScreenAtom } from '../../../sim-core/chem';
import { acidModel } from './molecules';
import {
  alphaApprox,
  alphaExact,
  acidPH,
  checkTask,
  fromP,
  leveled,
  lgK,
  makeTask,
  pairById,
  PAIRS,
  pKb,
  reactionById,
  REACTIONS,
  rng,
  side,
  strength,
  STRENGTH_NAME,
  type AcidTask,
} from './model';

const L = (de: string, en: string) => ({ de, en });

type Mode = 'bronsted' | 'leiter' | 'gleichgewicht' | 'ueben';

/** Dauer eines Durchlaufs der Protonenübergangs-Animation in s. */
const CYCLE = 4.5;
/** Säuren, die im Gleichgewichtsvergleich wählbar sind (ohne H₃O⁺ und H₂O). */
/** Verschiebung der x-Werte im Diagramm, damit die y-Achse links liegt (x = lg c₀ + XOFF). */
const XOFF = 6;
const COMPARE_IDS = PAIRS.filter((p) => p.id !== 'h3o' && p.id !== 'h2o').map((p) => p.id);

/**
 * Säurestärke und Protolyse: Protonenübergang nach Brønsted mit Säure-Base-Paaren,
 * pK_S-Leiter, Protolysegleichgewicht zweier Säuren im Vergleich, Aufgaben.
 */
export default defineSimulation({
  id: 'saeurestaerke',
  animated: true,
  animatedIf: (v) => v.mode === 'bronsted',
  layout: { aspect: 1.42, aspectNarrow: 0.54 },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'bronsted', label: L('Protonenübergang', 'Proton transfer') },
        { value: 'leiter', label: L('pK_S-Leiter', 'pK_a ladder') },
        { value: 'gleichgewicht', label: L('Protolysegleichgewicht', 'Protolysis equilibrium') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'bronsted',
    },
    {
      key: 'rx',
      type: 'choice',
      label: L('Reaktion', 'Reaction'),
      options: REACTIONS.map((r) => ({ value: r.id, label: r.title })),
      default: 'hcl',
      visibleIf: (v) => v.mode === 'bronsted',
    },
    {
      key: 'ac',
      type: 'choice',
      label: L('Säure-Base-Paar', 'Acid–base pair'),
      options: PAIRS.map((p) => ({ value: p.id, label: L(`${p.acid} / ${p.base}`, `${p.acid} / ${p.base}`) })),
      default: 'acetic',
      visibleIf: (v) => v.mode === 'leiter',
    },
    {
      key: 'a1',
      type: 'choice',
      label: L('Säure A', 'Acid A'),
      options: COMPARE_IDS.map((id) => ({ value: id, label: L(`${pairById(id).name.de} (${pairById(id).acid})`, `${pairById(id).name.en} (${pairById(id).acid})`) })),
      default: 'hcl',
      visibleIf: (v) => v.mode === 'gleichgewicht',
    },
    {
      key: 'a2',
      type: 'choice',
      label: L('Säure B', 'Acid B'),
      options: COMPARE_IDS.map((id) => ({ value: id, label: L(`${pairById(id).name.de} (${pairById(id).acid})`, `${pairById(id).name.en} (${pairById(id).acid})`) })),
      default: 'acetic',
      visibleIf: (v) => v.mode === 'gleichgewicht',
    },
    { key: 'lc', type: 'number', label: L('Konzentration: lg(c₀ in mol/L)', 'Concentration: lg(c₀ in mol/L)'), min: -6, max: 0, step: 0.5, default: -1, visibleIf: (v) => v.mode === 'gleichgewicht' },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 20, placeholder: L('eine Zahl', 'a number'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  actions: [
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'next', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'bronsted'
      ? L('Die Säure gibt ein Proton (H⁺) ab, die Base nimmt es auf. Gleiche Farbe = korrespondierendes Säure-Base-Paar.', 'The acid gives up a proton (H⁺), the base accepts it. Same colour = conjugate acid–base pair.')
      : v.mode === 'leiter'
        ? L('Oben die stärksten Säuren, unten die schwächsten. Rechts steht jeweils die korrespondierende Base.', 'Strongest acids at the top, weakest at the bottom. The conjugate base is on the right.')
        : v.mode === 'gleichgewicht'
          ? L('Vergleiche zwei Säuren gleicher Konzentration. Wie viele Teilchen haben ihr Proton abgegeben?', 'Compare two acids of the same concentration. How many particles have given up their proton?')
          : L('Rechne oder wähle die Nummer und gib sie ein.', 'Work it out or choose the number and enter it.'),
  readouts: [
    { key: 'k', label: L('lg K', 'lg K'), spoiler: true },
    { key: 'pk', label: L('pK_S', 'pK_a') },
    { key: 'kb', label: L('K_S und pK_B', 'K_a and pK_b'), spoiler: true },
    { key: 'a', label: L('α (A / B)', 'α (A / B)'), spoiler: true },
  ],
  presets: [
    { id: 'start', label: L('HCl gibt ein Proton an Wasser ab', 'HCl gives a proton to water'), values: { mode: 'bronsted', rx: 'hcl' } },
    { id: 'nh3', label: L('Wasser als Säure: Ammoniak', 'Water as an acid: ammonia'), values: { mode: 'bronsted', rx: 'nh3' } },
    { id: 'water', label: L('Autoprotolyse', 'Autoprotolysis'), values: { mode: 'bronsted', rx: 'water' } },
    { id: 'gas', label: L('Ohne Wasser: HCl und NH₃', 'Without water: HCl and NH₃'), values: { mode: 'bronsted', rx: 'gas' } },
    { id: 'ladder', label: L('pK_S-Leiter: Essigsäure', 'pK_a ladder: acetic acid'), values: { mode: 'leiter', ac: 'acetic' } },
    { id: 'strongWeak', label: L('Salzsäure gegen Essigsäure', 'Hydrochloric versus acetic acid'), values: { mode: 'gleichgewicht', a1: 'hcl', a2: 'acetic', lc: -1 } },
    { id: 'weakWeak', label: L('Ameisensäure gegen Blausäure', 'Formic acid versus hydrogen cyanide'), values: { mode: 'gleichgewicht', a1: 'formic', a2: 'hcn', lc: -1 } },
    { id: 'dilute', label: L('Verdünnte Essigsäure', 'Dilute acetic acid'), values: { mode: 'gleichgewicht', a1: 'hcl', a2: 'acetic', lc: -4 } },
    { id: 'quiz', label: L('Üben', 'Practice'), values: { mode: 'ueben', qn: 1, qa: '' } },
  ],
  strings: {
    de: {
      canvas: 'Säurestärke und Protolyse',
      canvasRx: 'Teilchen bei einem Protonenübergang mit Reaktionsgleichung und Säure-Base-Paaren',
      canvasLadder: 'Liste von Säuren nach pK_S mit ihren korrespondierenden Basen',
      canvasEq: 'Protolysegrad zweier Säuren über der Konzentration und Teilchenbilder beider Lösungen',
      canvasQuiz: 'Übungsaufgabe zu Säurestärke und Protolyse',
    },
    en: {
      canvas: 'Acid strength and protolysis',
      canvasRx: 'Particles in a proton transfer with reaction equation and acid–base pairs',
      canvasLadder: 'List of acids ordered by pK_a with their conjugate bases',
      canvasEq: 'Degree of protolysis of two acids against concentration and particle views of both solutions',
      canvasQuiz: 'Practice task on acid strength and protolysis',
    },
  },

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas'));
    const sheet = new TaskSheet(ctx, surface, (i) => ctx.set({ qa: String(i + 1) }));
    surface.autoZoom(720, 460);
    const p = ctx.params;
    const num = (x: number, d = 2) => ctx.fmt.num(x, d);
    const tx = (de: string, en: string) => (ctx.lang === 'de' ? de : en);
    const th = (): ChemTheme => ctx.theme;
    const mode = () => p.mode as Mode;
    const wideOf = (w: number, h: number) => w >= 600 && w / h >= 1.1;
    const pKname = () => tx('pK_S', 'pK_a');
    /** Aufgabenmodus (`_hide=1`): die gesuchten Angaben auch im Bild verdecken. */
    const hide = () => ctx.isHidden(mode() === 'bronsted' ? 'k' : mode() === 'leiter' ? 'kb' : 'a');
    const pKbname = () => tx('pK_B', 'pK_b');

    function sci(x: number, digits = 2): string {
      if (!Number.isFinite(x)) return '∞';
      if (x === 0) return '0';
      const a = Math.abs(x);
      if (a >= 1e-2 && a < 1e4) {
        const d = Math.max(0, digits - 1 - Math.floor(Math.log10(a)));
        return num(x, Math.min(d, 4));
      }
      let e = Math.floor(Math.log10(a));
      let m = x / 10 ** e;
      if (Math.abs(Number(m.toFixed(digits - 1))) >= 10) {
        m /= 10;
        e += 1;
      }
      const sup = String(e)
        .split('')
        .map((ch) => (ch === '-' ? '⁻' : '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(ch)]!))
        .join('');
      return Math.abs(m - 1) < 0.005 ? `10${sup}` : `${num(m, digits - 1)} · 10${sup}`;
    }

    /* -------------------------------------------------------------- */
    /* Zustand und Aufteilung                                         */
    /* -------------------------------------------------------------- */

    let task: AcidTask = makeTask(p.qn);
    let verdict: boolean | null = null;
    let tries = 0;
    let badInput = false;
    let score = { right: 0, all: 0 };
    let time = 0;
    let colors: AtomColors = readAtomColors();

    function layout(w: number, h: number): { a: Rect; b: Rect; c: Rect } {
      const wide = wideOf(w, h);
      const m = mode();
      const cw = Math.max(250, Math.min(320, Math.round(w * 0.37)));
      if (m === 'bronsted') {
        if (wide) {
          const h1 = Math.round(h * 0.68);
          return { a: { x: 0, y: 0, w: w - cw, h: h1 }, b: { x: 0, y: h1, w: w - cw, h: h - h1 }, c: { x: w - cw, y: 0, w: cw, h } };
        }
        const h1 = Math.round(h * 0.4);
        const h2 = Math.round(h * 0.19);
        return { a: { x: 0, y: 0, w, h: h1 }, b: { x: 0, y: h1, w, h: h2 }, c: { x: 0, y: h1 + h2, w, h: h - h1 - h2 } };
      }
      if (m === 'leiter') {
        if (wide) return { a: { x: 0, y: 0, w: w - cw, h }, b: { x: 0, y: 0, w: 1, h: 1 }, c: { x: w - cw, y: 0, w: cw, h } };
        const h1 = Math.round(h * 0.56);
        return { a: { x: 0, y: 0, w, h: h1 }, b: { x: 0, y: 0, w: 1, h: 1 }, c: { x: 0, y: h1, w, h: h - h1 } };
      }
      if (m === 'gleichgewicht') {
        if (wide) {
          const h1 = Math.round(h * 0.56);
          return { a: { x: 0, y: 0, w: w - cw, h: h1 }, b: { x: 0, y: h1, w: w - cw, h: h - h1 }, c: { x: w - cw, y: 0, w: cw, h } };
        }
        // Teilchenkästen bekommen genug Höhe für bis zu 20 Plaketten
        const h1 = Math.round(h * 0.27);
        const h2 = Math.round(h * 0.29);
        return { a: { x: 0, y: 0, w, h: h1 }, b: { x: 0, y: h1, w, h: h2 }, c: { x: 0, y: h1 + h2, w, h: h - h1 - h2 } };
      }
      const r = { x: 0, y: 0, w: 1, h: 1 };
      return { a: r, b: r, c: r };
    }

    const PAD = { left: 48, right: 16, top: 34, bottom: 30 };
    /** Karte innerhalb einer Fläche: überall gleicher Abstand */
    const inset = (r: Rect): Rect => ({ x: r.x + 6, y: r.y + 6, w: r.w - 12, h: r.h - 12 });
    const hidden = { x: 0, y: 0, w: 1, h: 1 };
    const plot = new Plot(surface, {
      x: [0, 6],
      y: [0, 100],
      equalAspect: false,
      pan: false,
      zoom: false,
      controls: false,
      region: (w, h) => (mode() === 'gleichgewicht' ? inset(layout(w, h).a) : hidden),
    });

    /* -------------------------------------------------------------- */
    /* Hilfen                                                         */
    /* -------------------------------------------------------------- */

    function wrapText(t: string, x: number, y: number, maxW: number, lh: number): number {
      const g = surface.g;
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

    function card(r: Rect, accent: string) {
      const g = surface.g;
      const box = inset(r);
      drawCard(g, box, th(), accent);
      g.save();
      g.textAlign = 'left';
      g.textBaseline = 'top';
      const x = box.x + 14;
      const maxW = box.w - 28;
      let y = box.y + 12;
      const bottom = box.y + box.h - 6;
      return {
        x,
        maxW,
        bottom,
        get y() {
          return y;
        },
        set y(v: number) {
          y = v;
        },
        line(t: string, color = th().text, weight = 500, size = 12) {
          size = Math.max(12, size);
          if (y + size > bottom) return;
          g.font = `${weight} ${size}px ${th().font}`;
          g.fillStyle = color;
          y = wrapText(t, x, y, maxW, size * 1.35);
        },
        done() {
          g.restore();
        },
      };
    }

    /** Beschriftung auf heller Plakette */
    function pill(label: string, x: number, y: number, color: string, size = 12, align: 'left' | 'center' = 'center'): void {
      const g = surface.g;
      const t = th();
      g.save();
      g.font = `700 ${size}px ${t.font}`;
      const w = g.measureText(label).width + size * 1.2;
      const x0 = align === 'left' ? x : x - w / 2;
      roundRect(g, x0, y - size * 0.85, w, size * 1.7, size * 0.85);
      g.fillStyle = withAlpha(t.dark ? '#0f1624' : '#ffffff', 0.88);
      g.fill();
      g.fillStyle = color;
      g.textAlign = 'left';
      g.textBaseline = 'middle';
      g.fillText(label, x0 + size * 0.6, y + 0.5);
      g.restore();
    }

    /** Ladung aus der Formel: „Cl⁻“ → −1, „NH₄⁺“ → +1, „CO₃²⁻“ → −2 */
    function chargeOf(label: string): number {
      const m = /(²?)([⁺⁻])$/.exec(label);
      return m ? (m[1] ? 2 : 1) * (m[2] === '⁺' ? 1 : -1) : 0;
    }

    /** Ladung als kleines Abzeichen */
    function badge(label: string, x: number, y: number, size: number): void {
      const q = chargeOf(label);
      if (!q) return;
      const g = surface.g;
      const t = th();
      g.save();
      g.beginPath();
      g.arc(x, y, size * 0.72, 0, Math.PI * 2);
      g.fillStyle = q > 0 ? t.series[3]! : t.series[0]!;
      g.fill();
      g.strokeStyle = t.dark ? '#0f1624' : '#ffffff';
      g.lineWidth = Math.max(1, size * 0.1);
      g.stroke();
      g.fillStyle = t.dark ? '#0f1624' : '#ffffff';
      g.font = `800 ${size}px ${t.font}`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(`${Math.abs(q) > 1 ? Math.abs(q) : ''}${q > 0 ? '+' : '−'}`, x, y + size * 0.05);
      g.restore();
    }

    /** Ausdehnung eines Modells in Bindungslängen, mit Kugelradius */
    function extent(m: Molecule3D): { x0: number; x1: number; y0: number; y1: number } {
      const e = { x0: 0, x1: 0, y0: 0, y1: 0 };
      for (const a of m.atoms) {
        const R = a.el === 'H' ? 0.24 : a.el === 'Cl' || a.el === 'S' || a.el === 'P' ? 0.44 : 0.36;
        e.x0 = Math.min(e.x0, a.pos[0] - R);
        e.x1 = Math.max(e.x1, a.pos[0] + R);
        e.y0 = Math.min(e.y0, a.pos[1] - R);
        e.y1 = Math.max(e.y1, a.pos[1] + R);
      }
      return e;
    }

    /* -------------------------------------------------------------- */
    /* Protonenübergang                                               */
    /* -------------------------------------------------------------- */

    const ease = (u: number) => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));

    function drawTransfer(area: Rect): void {
      const g = surface.g;
      const t = th();
      const r = inset(area);
      const rx = reactionById(p.rx);
      const c1 = hide() ? t.text : t.series[0]!;
      const c2 = hide() ? t.text : t.series[1]!;
      const hot = t.series[3]!;
      drawModelStage(g, r, t, t.series[4]!);
      const small = r.w < 420;
      const fs = small ? 16 : 20;
      const tt = prefersReducedMotion() ? 2.2 : time % CYCLE;
      // Phasen: Annähern 0–1, Übergang 1–1,8, Trennen 1,8–2,8, Halten
      const near = ease(tt) * (1 - ease(tt - 1.8));
      const jump = ease((tt - 1) / 0.8);
      const after = tt >= 1.8;

      // Links das Paar 1 (gibt das Proton ab), rechts das Paar 2 (freies Elektronenpaar zeigt nach links)
      const A = acidModel(rx.pair1);
      const B = acidModel(rx.pair2, true);
      const ea = extent(A.acid);
      const eb = extent(B.acid);
      const close = A.protonAt - B.protonAt + 0.5;
      const far = close + 1.25;
      const spanX = far - ea.x0 + eb.x1;
      const yHi = Math.max(ea.y1, eb.y1);
      const yLo = Math.min(ea.y0, eb.y0);
      const top = r.y + 44;
      const bottom = r.y + r.h - fs * 1.4 - (small ? 40 : 34);
      const bond = Math.min((r.w - 30) / spanX, (bottom - top - 34) / (yHi - yLo), 96);
      const gap = (far + (close - far) * near) * bond;
      const mid = r.x + r.w / 2 + ((-ea.x0 - eb.x1) * bond) / 2;
      const ax = mid - gap / 2;
      const bx = mid + gap / 2;
      const cy = (top + bottom) / 2 - 8 + ((yHi + yLo) / 2) * bond;
      const attachedA = jump <= 0;
      const attachedB = jump >= 1;
      const glow = (on: boolean, m: Molecule3D) => (on ? [{ atoms: [m.atoms.length - 1], color: hot }] : undefined);
      const model = (m: Molecule3D, x: number, on: boolean): ScreenAtom[] =>
        drawMolecule3D(g, m, { cx: x, cy, bond, yaw: 0, pitch: 0, style: 'ballstick', colors, theme: t, labels: true, floor: true, glow: glow(on, m) });
      const sa = model(attachedA ? A.acid : A.base, ax, attachedA);
      const sb = model(attachedB ? B.acid : B.base, bx, attachedB);
      // Freies Elektronenpaar: erst an der Base, nach dem Übergang am anderen Molekül
      const pair = (a: ScreenAtom, dir: number, alpha: number): void => {
        if (alpha <= 0.02) return;
        g.save();
        g.globalAlpha = alpha;
        g.fillStyle = t.series[4]!;
        const d = Math.max(3, bond * 0.055);
        for (const k of [-1, 1]) {
          g.beginPath();
          g.arc(a.x + dir * (a.r + d * 2.2), a.y + k * d * 1.7, d, 0, Math.PI * 2);
          g.fill();
        }
        g.restore();
      };
      pair(sb[0]!, -1, 1 - jump);
      pair(sa[0]!, 1, jump);
      // Proton unterwegs
      const xFrom = ax + A.protonAt * bond;
      const xTo = bx + B.protonAt * bond;
      const px = xFrom + (xTo - xFrom) * jump;
      const py = cy - bond * 0.12 * Math.sin(Math.PI * jump);
      const pr = Math.max(9, bond * 0.24);
      if (!attachedA && !attachedB) {
        const halo = g.createRadialGradient(px, py, pr * 0.5, px, py, pr * 2.2);
        halo.addColorStop(0, withAlpha(hot, 0.6));
        halo.addColorStop(1, withAlpha(hot, 0));
        g.fillStyle = halo;
        g.beginPath();
        g.arc(px, py, pr * 2.2, 0, Math.PI * 2);
        g.fill();
        drawSphere(g, px, py, pr, atomColor(colors, 'H'), { dark: t.dark });
      }
      // „H⁺“ bleibt am wandernden Proton
      pill('H⁺', px, py + pr + 15, hot, small ? 13 : 15);
      // Ladungen am Atom, das das Proton abgibt oder aufnimmt
      const corner = (S: ScreenAtom[], left: boolean): [number, number] => [S[0]!.x + (left ? -1 : 1) * S[0]!.r * 0.95, S[0]!.y + S[0]!.r * 0.95];
      const la = attachedA ? rx.acid1 : rx.base1;
      const lb = attachedB ? rx.acid2 : rx.base2;
      badge(la, ...corner(sa, true), small ? 15 : 19);
      badge(lb, ...corner(sb, false), small ? 15 : 19);

      // Formel und Rolle unter den Teilchen, ohne sich zu überdecken
      const middle = r.x + r.w / 2;
      const xa = (Math.min(...sa.map((s) => s.x)) + Math.max(...sa.map((s) => s.x))) / 2;
      const xb = (Math.min(...sb.map((s) => s.x)) + Math.max(...sb.map((s) => s.x))) / 2;
      g.save();
      g.textAlign = 'center';
      g.textBaseline = 'top';
      const role = (formula: string, label: string, x: number, color: string, left: boolean) => {
        g.fillStyle = color;
        const y0 = bottom + 4;
        const place = (s: string, y: number, font: string) => {
          g.font = font;
          const half = g.measureText(s).width / 2;
          g.fillText(s, left ? Math.max(r.x + 10 + half, Math.min(x, middle - 6 - half)) : Math.min(r.x + r.w - 10 - half, Math.max(x, middle + 6 + half)), y);
        };
        place(formula, y0, `800 ${fs}px ${t.font}`);
        if (hide()) return;
        const rs = small ? 12 : 14;
        g.font = `650 ${rs}px ${t.font}`;
        const room = middle - 6 - (r.x + 10);
        // zu lange Angaben zweizeilig („Säure 1“ / „(Donator)“)
        const lines = g.measureText(label).width <= room ? [label] : label.split(' (').map((q, k) => (k ? `(${q}` : q));
        lines.forEach((ln, k) => place(ln, y0 + fs * 1.3 + k * (rs + 2), `650 ${rs}px ${t.font}`));
      };
      role(after ? rx.base1 : rx.acid1, after ? tx('Base 1', 'base 1') : tx('Säure 1 (Donator)', 'acid 1 (donor)'), xa, c1, true);
      role(after ? rx.acid2 : rx.base2, after ? tx('Säure 2', 'acid 2') : tx('Base 2 (Akzeptor)', 'base 2 (acceptor)'), xb, c2, false);
      g.restore();
      pill(after ? tx('nach dem Protonenübergang', 'after the proton transfer') : tx('vor dem Protonenübergang', 'before the proton transfer'), middle, r.y + 22, t.text, small ? 13 : 14);
    }

    /** Gleichung mit Klammern für die beiden Säure-Base-Paare. */
    function drawEquation(area: Rect): void {
      const g = surface.g;
      const t = th();
      const r = inset(area);
      drawCard(g, r, t, t.series[0]!);
      const rx = reactionById(p.rx);
      const s = side(rx);
      const arrow = s === 'right' && lgK(rx) > 4 ? '→' : '⇌';
      const c1 = hide() ? t.text : t.series[0]!;
      const c2 = hide() ? t.text : t.series[1]!;
      const ph = rx.phases;
      const st = (i: number) => (ph && ph[i] ? `(${ph[i]})` : '');
      const parts = [
        { text: rx.acid1 + st(0), color: c1, role: tx('Säure 1', 'acid 1') },
        { text: '+', color: t.text, role: '' },
        { text: rx.base2 + st(1), color: c2, role: tx('Base 2', 'base 2') },
        { text: arrow, color: t.text, role: '' },
        { text: rx.base1 + st(2), color: c1, role: tx('Base 1', 'base 1') },
        { text: '+', color: t.text, role: '' },
        { text: rx.acid2 + st(3), color: c2, role: tx('Säure 2', 'acid 2') },
      ];
      let fs = r.w < 420 ? 17 : 22;
      g.save();
      g.font = `700 ${fs}px ${t.font}`;
      const gapW = fs * 0.6;
      let total = parts.reduce((a, q) => a + g.measureText(q.text).width, 0) + gapW * (parts.length - 1);
      if (total > r.w - 20) {
        fs = Math.floor((fs * (r.w - 20)) / total);
        g.font = `700 ${fs}px ${t.font}`;
        total = parts.reduce((a, q) => a + g.measureText(q.text).width, 0) + gapW * (parts.length - 1);
      }
      let x = r.x + (r.w - total) / 2;
      // Höhe des Blocks: Gleichung, Rollen, zwei Klammern
      const block = fs + 26 + 26 * 2;
      const y = r.y + Math.max(8, (r.h - block) / 2);
      const centers: number[] = [];
      g.textBaseline = 'top';
      g.textAlign = 'left';
      for (const q of parts) {
        const w = g.measureText(q.text).width;
        g.fillStyle = q.color;
        g.fillText(q.text, x, y);
        centers.push(x + w / 2);
        x += w + gapW;
      }
      if (hide()) {
        g.restore();
        return;
      }
      g.font = `600 12px ${t.font}`;
      g.textAlign = 'center';
      parts.forEach((q, i) => {
        if (!q.role) return;
        g.fillStyle = q.color;
        g.fillText(q.role, centers[i]!, y + fs + 5);
      });
      // Klammern der Paare
      const bracket = (i: number, j: number, yy: number, color: string, label: string) => {
        g.strokeStyle = color;
        g.lineWidth = 2;
        g.beginPath();
        g.moveTo(centers[i]!, yy - 6);
        g.lineTo(centers[i]!, yy);
        g.lineTo(centers[j]!, yy);
        g.lineTo(centers[j]!, yy - 6);
        g.stroke();
        g.fillStyle = color;
        g.font = `650 12px ${t.font}`;
        g.textBaseline = 'middle';
        // Beschriftung unterbricht die Klammer
        const cx = (centers[i]! + centers[j]!) / 2;
        const w = g.measureText(label).width + 10;
        g.fillStyle = t.dark ? '#141b26' : '#ffffff';
        g.fillRect(cx - w / 2, yy - 7, w, 14);
        g.fillStyle = color;
        g.fillText(label, cx, yy + 0.5);
      };
      const yb = y + fs + 31;
      bracket(0, 4, yb, t.series[0]!, tx(`Paar 1: ${pairById(rx.pair1).acid}/${pairById(rx.pair1).base}`, `pair 1: ${pairById(rx.pair1).acid}/${pairById(rx.pair1).base}`));
      bracket(2, 6, yb + 22, t.series[1]!, tx(`Paar 2: ${pairById(rx.pair2).acid}/${pairById(rx.pair2).base}`, `pair 2: ${pairById(rx.pair2).acid}/${pairById(rx.pair2).base}`));
      g.restore();
    }

    function drawRxCard(r: Rect): void {
      const t = th();
      const rx = reactionById(p.rx);
      const p1 = pairById(rx.pair1);
      const p2 = pairById(rx.pair2);
      const k = lgK(rx);
      const w = card(r, t.series[0]!);
      w.line(rx.title[ctx.lang], t.text, 750, r.w > 270 ? 15 : 13);
      w.y += 3;
      if (!hide()) w.line(rx.note[ctx.lang], t.text, 500, 11.5);
      w.y += 4;
      w.line(tx('Säure = Protonendonator, Base = Protonenakzeptor (Brønsted).', 'Acid = proton donor, base = proton acceptor (Brønsted).'), t.muted, 600, 11);
      w.line(tx('Aus einer Säure wird durch Abgabe von H⁺ ihre korrespondierende Base.', 'Giving up H⁺ turns an acid into its conjugate base.'), t.muted, 500, 11);
      if (hide()) {
        w.line(tx('Ergebnisse verdeckt: erst selbst überlegen.', 'Results hidden: think for yourself first.'), t.muted);
        return w.done();
      }
      w.y += 4;
      w.line(`${pKname()}(${p1.acid}) = ${num(p1.pKa, 2)}`, t.series[0]!, 700, 12);
      w.line(`${pKname()}(${p2.acid}) = ${num(p2.pKa, 2)}`, t.series[1]!, 700, 12);
      w.line(`lg K = ${num(p2.pKa, 2)} − ${p1.pKa < 0 ? `(${num(p1.pKa, 2)})` : num(p1.pKa, 2)} = ${num(k, 2)}`, t.text, 600, 11.5);
      const weaker = p1.pKa > p2.pKa ? p1.acid : p2.acid;
      w.line(
        side(rx) === 'both'
          ? tx('Beide Säuren sind gleich stark: K = 1.', 'Both acids are equally strong: K = 1.')
          : tx(
              `Das Gleichgewicht liegt ${side(rx) === 'right' ? 'rechts' : 'links'} – auf der Seite der schwächeren Säure (${weaker}).`,
              `The equilibrium lies to the ${side(rx) === 'right' ? 'right' : 'left'} – on the side of the weaker acid (${weaker}).`,
            ),
        t.series[4]!,
        700,
        11.5,
      );
      const room = w.bottom - w.y;
      const barX = w.x;
      const barW = w.maxW;
      const barY = Math.min(w.bottom - 34, w.y + 22);
      w.done();
      if (room > 76) drawBalance(barX, barY, barW, k);
    }

    /** Wohin das Gleichgewicht neigt: Balken von „links“ bis „rechts“ mit Zeiger bei lg K. */
    function drawBalance(x: number, y: number, w: number, k: number): void {
      const g = surface.g;
      const t = th();
      const X = (v: number) => x + w / 2 + (Math.max(-18, Math.min(18, v)) / 18) * (w / 2);
      g.save();
      g.fillStyle = withAlpha(t.text, 0.09);
      roundRect(g, x, y, w, 12, 6);
      g.fill();
      const a = Math.min(X(0), X(k));
      const b = Math.max(X(0), X(k));
      g.fillStyle = t.series[4]!;
      roundRect(g, a, y, Math.max(3, b - a), 12, Math.min(6, (b - a) / 2));
      g.fill();
      g.strokeStyle = withAlpha(t.text, 0.5);
      g.lineWidth = 1.5;
      g.beginPath();
      g.moveTo(X(0), y - 4);
      g.lineTo(X(0), y + 16);
      g.stroke();
      drawSphere(g, X(k), y + 6, 9, t.series[4]!, { dark: t.dark });
      g.font = `600 12px ${t.font}`;
      g.fillStyle = t.muted;
      g.textBaseline = 'top';
      g.textAlign = 'left';
      g.fillText(tx('Edukte', 'reactants'), x, y + 19);
      g.textAlign = 'right';
      g.fillText(tx('Produkte', 'products'), x + w, y + 19);
      g.textAlign = 'center';
      g.fillText('lg K = 0', X(0), y + 19);
      g.restore();
    }

    /* -------------------------------------------------------------- */
    /* pK_S-Leiter                                                    */
    /* -------------------------------------------------------------- */

    function drawLadder(area: Rect): void {
      const g = surface.g;
      const t = th();
      const r = inset(area);
      drawCard(g, r, t, t.series[3]!);
      const n = PAIRS.length;
      const top = r.y + 34;
      const bottom = r.y + r.h - 12;
      const rowH = (bottom - top) / n;
      const fs = Math.max(12, Math.min(16, rowH * 0.5));
      const xAcid = r.x + 34 + (r.w - 68) * 0.18;
      const xArrow = r.x + 34 + (r.w - 68) * 0.38;
      const xBase = r.x + 34 + (r.w - 68) * 0.58;
      const xPk = r.x + 34 + (r.w - 68) * 0.84;
      g.save();
      g.textBaseline = 'middle';
      g.font = `700 12px ${t.font}`;
      g.fillStyle = t.muted;
      g.textAlign = 'center';
      g.fillText(tx('Säure', 'acid'), xAcid, r.y + 19);
      g.fillText(pKname(), xPk, r.y + 19);
      g.fillText(tx('korresp. Base', 'conj. base'), xBase, r.y + 19);
      PAIRS.forEach((pr, i) => {
        const y = top + rowH * (i + 0.5);
        const on = pr.id === p.ac;
        const st = strength(pr.pKa);
        const band = st === 'veryStrong' ? t.series[3]! : st === 'strong' ? t.series[4]! : st === 'weak' ? t.series[0]! : t.series[2]!;
        g.fillStyle = withAlpha(band, on ? 0.3 : i % 2 ? 0.08 : 0.13);
        roundRect(g, r.x + 34, y - rowH / 2 + 1, r.w - 68, rowH - 2, 6);
        g.fill();
        if (on) {
          g.strokeStyle = band;
          g.lineWidth = 2;
          g.stroke();
        }
        g.font = `${on ? 800 : 600} ${fs}px ${t.font}`;
        g.fillStyle = t.text;
        g.fillText(pr.acid, xAcid, y);
        g.fillText(num(pr.pKa, 2), xPk, y);
        g.fillText(pr.base, xBase, y);
        g.font = `500 ${fs - 1}px ${t.font}`;
        g.fillStyle = t.muted;
        g.fillText('⇌ H⁺ +', xArrow, y);
      });
      // Pfeile am Rand
      const arrow = (x: number, y1: number, y2: number, color: string, label: string) => {
        g.strokeStyle = color;
        g.fillStyle = color;
        g.lineWidth = 3;
        g.beginPath();
        g.moveTo(x, y1);
        g.lineTo(x, y2);
        g.stroke();
        const d = y2 > y1 ? 1 : -1;
        g.beginPath();
        g.moveTo(x, y2 + d * 2);
        g.lineTo(x - 6, y2 - d * 8);
        g.lineTo(x + 6, y2 - d * 8);
        g.closePath();
        g.fill();
        g.save();
        g.translate(x + (x < r.x + r.w / 2 ? -10 : 10), (y1 + y2) / 2);
        g.rotate(-Math.PI / 2);
        g.font = `700 12px ${t.font}`;
        g.textAlign = 'center';
        g.fillText(label, 0, 0);
        g.restore();
      };
      arrow(r.x + 25, bottom - 6, top + 6, t.series[3]!, tx('Säurestärke nimmt zu', 'acid strength increases'));
      arrow(r.x + r.w - 25, top + 6, bottom - 6, t.series[2]!, tx('Basenstärke nimmt zu', 'base strength increases'));
      g.restore();
    }

    function drawLadderCard(r: Rect): void {
      const t = th();
      const pr = pairById(p.ac);
      const w = card(r, t.series[0]!);
      w.line(`${pr.name[ctx.lang]}: ${pr.acid} ⇌ H⁺ + ${pr.base}`, t.text, 700, 12.5);
      if (hide()) {
        w.line(`${pKname()} = ${num(pr.pKa, 2)}`, t.series[0]!, 700, 12);
        return w.done();
      }
      w.line(`${pKname()} = ${num(pr.pKa, 2)} · ${tx('K_S', 'K_a')} = ${sci(fromP(pr.pKa))} mol/L`, t.series[0]!, 700, 12);
      w.line(`${pKbname()}(${pr.base}) = 14 − ${pr.pKa < 0 ? `(${num(pr.pKa, 2)})` : num(pr.pKa, 2)} = ${num(pKb(pr.pKa), 2)}`, t.series[2]!, 700, 12);
      w.line(tx(`Einordnung (Faustregel): ${STRENGTH_NAME[strength(pr.pKa)].de}`, `Classification (rule of thumb): ${STRENGTH_NAME[strength(pr.pKa)].en}`), t.text, 600, 11.5);
      w.y += 4;
      if (pr.id === 'h3o' || pr.id === 'h2o')
        w.line(
          tx(
            'H₃O⁺ ist die stärkste Säure, OH⁻ die stärkste Base, die es in Wasser geben kann. Ältere Bücher verwenden für H₃O⁺ und H₂O die Werte −1,74 und 15,74.',
            'H₃O⁺ is the strongest acid and OH⁻ the strongest base that can exist in water. Older books use −1.74 and 15.74 for H₃O⁺ and H₂O.',
          ),
          t.muted,
          500,
          11,
        );
      else if (leveled(pr.pKa))
        w.line(
          tx(
            `${pr.acid} ist stärker als H₃O⁺ und gibt sein Proton in Wasser vollständig ab. In Wasser sehen alle solchen Säuren gleich stark aus (nivellierender Effekt).`,
            `${pr.acid} is stronger than H₃O⁺ and gives its proton to water completely. In water all such acids look equally strong (levelling effect).`,
          ),
          t.muted,
          500,
          11,
        );
      else {
        const c = 0.1;
        w.line(
          tx(
            `In Wasser (c₀ = 0,1 mol/L): pH ≈ ${num(acidPH(pr.pKa, c), 2)}, Protolysegrad ${num(alphaExact(pr.pKa, c) * 100, alphaExact(pr.pKa, c) < 0.01 ? 3 : 1)} %.`,
            `In water (c₀ = 0.1 mol/L): pH ≈ ${num(acidPH(pr.pKa, c), 2)}, degree of protolysis ${num(alphaExact(pr.pKa, c) * 100, alphaExact(pr.pKa, c) < 0.01 ? 3 : 1)} %.`,
          ),
          t.text,
          500,
          11.5,
        );
      }
      w.y += 2;
      w.line(
        tx(
          'Je stärker eine Säure, desto schwächer ihre korrespondierende Base: pK_S + pK_B = 14. Eine Säure reagiert mit jeder Base, die weiter unten rechts steht, überwiegend.',
          'The stronger an acid, the weaker its conjugate base: pK_a + pK_b = 14. An acid reacts largely with any base further down on the right.',
        ),
        t.muted,
        500,
        11,
      );
      // Säure und korrespondierende Base als Modelle, wenn Platz ist
      const box = { x: w.x, y: w.y + 4, w: w.maxW, h: w.bottom - w.y - 8 };
      w.done();
      if (box.h >= 84) drawPairModels(box, pr.id, pr.acid, pr.base);
    }

    /** Säure (mit leuchtendem Proton) ⇌ korrespondierende Base */
    function drawPairModels(box: Rect, id: string, acid: string, base: string): void {
      const g = surface.g;
      const t = th();
      const A = acidModel(id);
      const e = extent(A.acid);
      const cell = (box.w - 34) / 2;
      const h = Math.min(box.h, 190);
      const y0 = box.y + (box.h - h) / 2;
      const bond = Math.min(cell / (e.x1 - e.x0), (h - 44) / (e.y1 - e.y0), 58);
      [A.acid, A.base].forEach((m, k) => {
        const mx = box.x + cell / 2 + k * (cell + 34);
        const cx = mx - ((e.x0 + e.x1) / 2) * bond;
        const cy = y0 + (h - 34) / 2 + ((e.y0 + e.y1) / 2) * bond;
        drawMolecule3D(g, m, { cx, cy, bond, yaw: 0, pitch: 0, style: 'ballstick', colors, theme: t, labels: true, floor: true, glow: k ? undefined : [{ atoms: [m.atoms.length - 1], color: t.series[3]! }] });
        g.save();
        g.font = `700 14px ${t.font}`;
        g.fillStyle = k ? t.series[2]! : t.series[0]!;
        g.textAlign = 'center';
        g.textBaseline = 'alphabetic';
        g.fillText(k ? base : acid, mx, y0 + h - 4);
        g.restore();
      });
      g.save();
      g.font = `700 20px ${t.font}`;
      g.fillStyle = t.muted;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText('⇌', box.x + box.w / 2, y0 + (h - 34) / 2);
      g.restore();
    }

    /* -------------------------------------------------------------- */
    /* Protolysegleichgewicht                                         */
    /* -------------------------------------------------------------- */

    const plotCard = (): Rect => inset(layout(surface.width, surface.height).a);

    function setupEqPlot(): void {
      plot.setAxes({ x: { label: 'lg c₀', minStep: 1, format: (v) => num(v - XOFF, 0) }, y: { label: tx('α in %', 'α in %'), minStep: 20, format: (v) => num(v, 0) } });
      plot.setRangePadded([-6 + XOFF, XOFF], [0, 100], PAD);
    }

    function drawEqPlot(): void {
      const t = th();
      const ids = [p.a1, p.a2];
      const cols = [t.series[3]!, t.series[0]!];
      drawCard(surface.g, plotCard(), t, t.series[0]!);
      plot.begin();
      plot.grid();
      ids.forEach((id, k) => {
        const pr = pairById(id);
        const pts: [number, number][] = [];
        for (let lc = -6; lc <= 0.001; lc += 0.05) pts.push([lc + XOFF, 100 * alphaExact(pr.pKa, 10 ** lc)]);
        plot.polyline(pts, { color: cols[k], width: 3 });
        plot.point(p.lc + XOFF, 100 * alphaExact(pr.pKa, 10 ** p.lc), { color: cols[k], radius: 6 });
      });
      plot.vline(p.lc + XOFF, { color: withAlpha(t.muted, 0.5), width: 1, dash: [4, 4] });
      // Ursprung liegt bei lg c₀ = −6: Die Null dort ausblenden und −6 selbst schreiben
      const ox = plot.px(0);
      const oy = plot.py(0);
      plot.axes({ blocked: [{ x: ox - 24, y: oy + 1, w: 22, h: 18 }] });
      plot.end();
      const g = surface.g;
      const r = plot.rect;
      g.save();
      g.font = `500 12px ${t.font}`;
      g.fillStyle = t.muted;
      g.textAlign = 'center';
      g.textBaseline = 'top';
      g.fillText(num(-6, 0), ox, oy + 6);
      g.font = `700 12.5px ${t.font}`;
      g.textAlign = 'right';
      g.textBaseline = 'top';
      ids.forEach((id, k) => {
        g.fillStyle = cols[k]!;
        const label = `${k === 0 ? 'A' : 'B'}: ${pairById(id).acid}${r.w < 420 ? '' : ` (${pKname()} ${num(pairById(id).pKa, 2)})`}`;
        const lx = r.x + r.w - 18;
        const ly = r.y + r.h * 0.36 + k * 20;
        const lw = g.measureText(label).width;
        g.fillStyle = withAlpha(t.dark ? '#141b26' : '#ffffff', 0.9);
        g.fillRect(lx - lw - 5, ly - 3, lw + 10, 20);
        g.fillStyle = cols[k]!;
        g.fillText(label, lx, ly);
      });
      g.restore();
    }

    /** 10 gelöste Säureteilchen als Modelle: HA, A⁻ (leuchtet in der Reihenfarbe) und H₃O⁺ */
    function drawPair(box: Rect, id: string, color: string, tag: string): void {
      const g = surface.g;
      const t = th();
      const pr = pairById(id);
      const a = alphaExact(pr.pKa, 10 ** p.lc);
      const N = 10;
      const ion = Math.round(a * N);
      const hot = t.series[4]!;
      drawCard(g, box, t, color);
      g.save();
      roundRect(g, box.x + 1, box.y + 1, box.w - 2, box.h - 2, 12);
      g.clip();
      const water = g.createLinearGradient(0, box.y, 0, box.y + box.h);
      water.addColorStop(0, withAlpha('#7db4e6', 0));
      water.addColorStop(1, withAlpha('#7db4e6', t.dark ? 0.26 : 0.3));
      g.fillStyle = water;
      g.fillRect(box.x, box.y, box.w, box.h);
      g.fillStyle = color;
      const head = `${tag}: ${box.w < 210 ? '' : `${pr.acid}, `}α = ${hide() ? '?' : `${num(a * 100, a < 0.01 ? 2 : 1)} %`}`;
      g.font = `750 13px ${t.font}`;
      g.textAlign = 'left';
      g.textBaseline = 'top';
      g.fillText(head, box.x + 12, box.y + 9);
      // Zählung: gleiche Farben wie der Hof der Teilchen
      const parts: [string, string][] = [
        [`${N - ion} ${pr.acid}`, t.text],
        [`${ion} ${pr.base}`, color],
        [`${ion} H₃O⁺`, hot],
      ];
      g.font = `650 12px ${t.font}`;
      let ly = box.y + 27;
      let lx = box.x + 12;
      for (const [l, c] of parts) {
        g.fillStyle = c;
        const lw = g.measureText(l).width;
        if (lx + lw > box.x + box.w - 6) {
          lx = box.x + 12;
          ly += 16;
        }
        g.fillText(l, lx, ly);
        lx += lw + 11;
      }
      const items: { m: Molecule3D; label: string; glow?: string }[] = [];
      const M = acidModel(pr.id);
      const O = acidModel('h3o');
      for (let k = 0; k < N - ion; k++) items.push({ m: M.acid, label: pr.acid });
      for (let k = 0; k < ion; k++) items.push({ m: M.base, label: pr.base, glow: color }, { m: O.acid, label: 'H₃O⁺', glow: hot });
      const r = rng(5);
      const order = items.map((_, i) => i).sort(() => r() - 0.5);
      const top = ly + 19;
      const h = box.y + box.h - 6 - top;
      const cols = Math.max(2, Math.round(Math.sqrt((items.length * (box.w - 12)) / h)));
      const rows = Math.ceil(items.length / cols);
      const cw = (box.w - 12) / cols;
      const ch = h / rows;
      const ext = [M.acid, O.acid].map(extent);
      const bond = Math.min(...ext.map((e) => Math.min((cw - 6) / (e.x1 - e.x0 + 0.5), (ch - 4) / (e.y1 - e.y0 + 0.3))), 26);
      order.forEach((idx, slot) => {
        const it = items[idx]!;
        const e = extent(it.m);
        const cx = box.x + 6 + ((slot % cols) + 0.5) * cw + (r() - 0.5) * cw * 0.12;
        const cy = top + (Math.floor(slot / cols) + 0.5) * ch + (r() - 0.5) * ch * 0.1;
        if (it.glow) {
          const R = Math.min(cw, ch) * 0.56;
          const halo = g.createRadialGradient(cx, cy, R * 0.15, cx, cy, R);
          halo.addColorStop(0, withAlpha(it.glow, t.dark ? 0.55 : 0.42));
          halo.addColorStop(1, withAlpha(it.glow, 0));
          g.fillStyle = halo;
          g.beginPath();
          g.arc(cx, cy, R, 0, Math.PI * 2);
          g.fill();
        }
        const S = drawMolecule3D(g, it.m, { cx: cx - ((e.x0 + e.x1) / 2) * bond, cy: cy + ((e.y0 + e.y1) / 2) * bond, bond, yaw: 0, pitch: 0, style: 'ballstick', colors, theme: t });
        badge(it.label, Math.max(...S.map((q) => q.x + q.r)) + 2, Math.min(...S.map((q) => q.y - q.r)) + 1, Math.max(8, Math.min(12, bond * 0.5)));
      });
      g.restore();
    }

    function drawEqParticles(r: Rect): void {
      const t = th();
      const half = (r.w - 24) / 2;
      drawPair({ x: r.x + 6, y: r.y + 6, w: half, h: r.h - 12 }, p.a1, t.series[3]!, 'A');
      drawPair({ x: r.x + 18 + half, y: r.y + 6, w: half, h: r.h - 12 }, p.a2, t.series[0]!, 'B');
    }

    function drawEqCard(r: Rect): void {
      const t = th();
      const c = 10 ** p.lc;
      const w = card(r, t.series[0]!);
      w.line('HA + H₂O ⇌ A⁻ + H₃O⁺', t.text, 700, 13);
      w.line(`${tx('K_S', 'K_a')} = c(A⁻) · c(H₃O⁺) / c(HA)`, t.muted, 600, 11);
      w.line(`${tx('Ausgangskonzentration', 'initial concentration')} c₀ = ${sci(c)} mol/L`, t.text, 600, 11.5);
      w.y += 2;
      for (const [id, color, tag] of [
        [p.a1, t.series[3]!, 'A'],
        [p.a2, t.series[0]!, 'B'],
      ] as const) {
        const pr = pairById(id);
        const a = alphaExact(pr.pKa, c);
        w.line(`${tag}: ${pr.acid} · ${pKname()} ${num(pr.pKa, 2)}${hide() ? '' : ` · pH ${num(acidPH(pr.pKa, c), 2)} · α ${num(a * 100, a < 0.01 ? 2 : 1)} %`}`, color, 700, 11.5);
      }
      if (hide()) {
        w.line(tx('Ergebnisse verdeckt: erst selbst überlegen.', 'Results hidden: think for yourself first.'), t.muted);
        return w.done();
      }
      w.y += 4;
      const pr2 = pairById(p.a2);
      w.line(
        tx(
          'Ostwald’sches Verdünnungsgesetz: K_S = α² · c₀ / (1 − α). Für schwache Säuren gilt α ≈ √(K_S / c₀): Beim Verdünnen auf ein Hundertstel wird α etwa zehnmal so groß.',
          'Ostwald’s dilution law: K_a = α² · c₀ / (1 − α). For weak acids α ≈ √(K_a / c₀): diluting a hundredfold makes α about ten times larger.',
        ),
        t.text,
        500,
        11,
      );
      if (!leveled(pr2.pKa) && alphaApprox(pr2.pKa, c) < 1)
      {
        const ap = alphaApprox(pr2.pKa, c);
        w.line(tx(`B mit Näherung: α ≈ ${num(ap * 100, 2)} %`, `B by approximation: α ≈ ${num(ap * 100, 2)} %`), t.muted, 600, 11);
        if (ap > 0.05) w.line(tx('Die Näherung taugt nur, solange α klein ist (unter etwa 5 %).', 'The approximation only works while α is small (below about 5 %).'), t.series[3]!, 600, 11);
      }
      w.line(
        tx('Starke Säuren sind bei jeder Konzentration fast vollständig protolysiert; der Unterschied zur schwachen Säure ist bei kleinen Konzentrationen geringer.', 'Strong acids are almost completely protolysed at every concentration; the difference from a weak acid is smaller at low concentrations.'),
        t.muted,
        500,
        11,
      );
      w.done();
    }

    /* -------------------------------------------------------------- */
    /* Üben                                                           */
    /* -------------------------------------------------------------- */

    function drawQuiz(W: number, H: number): void {
      sheet.draw(W, H, {
        n: p.qn,
        advanced: task.level !== 1,
        question: task.text[ctx.lang],
        choices: task.choices?.map((c) => c[ctx.lang]),
        unit: task.unit,
        answer: p.qa,
        badInput,
        verdict,
        tries,
        solution: task.solution[ctx.lang],
        score,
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
    /* Anzeigen                                                       */
    /* -------------------------------------------------------------- */

    function updateReadouts(): void {
      for (const k of ['k', 'pk', 'kb', 'a']) ctx.readout(k, null);
      const m = mode();
      if (m === 'bronsted') ctx.readout('k', num(lgK(reactionById(p.rx)), 2));
      else if (m === 'leiter') {
        const pKa = pairById(p.ac).pKa;
        ctx.readout('pk', num(pKa, 2));
        ctx.readout('kb', `${sci(fromP(pKa))} mol/L; ${num(pKb(pKa), 2)}`);
      }
      else if (m === 'gleichgewicht') {
        const c = 10 ** p.lc;
        ctx.readout('a', `${num(alphaExact(pairById(p.a1).pKa, c) * 100, 1)} % / ${num(alphaExact(pairById(p.a2).pKa, c) * 100, 1)} %`);
      }
    }

    return {
      update(changed, source) {
        const fresh = source === 'init' || source === 'replace';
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
        if (changed.has('rx')) time = 0;
        if (mode() === 'gleichgewicht') setupEqPlot();
        const m = mode();
        surface.canvas.setAttribute('aria-label', ctx.t(m === 'bronsted' ? 'canvasRx' : m === 'leiter' ? 'canvasLadder' : m === 'gleichgewicht' ? 'canvasEq' : 'canvasQuiz'));
        updateReadouts();
        if (m === 'bronsted' && !prefersReducedMotion()) ctx.clock.play();
      },
      action(id) {
        if (id === 'check') runCheck();
        else if (id === 'next') {
          ctx.set({ qn: p.qn >= 999 ? 1 : p.qn + 1, qa: '' });
          return;
        }
        ctx.requestRender();
      },
      tick(dt) {
        if (mode() !== 'bronsted' || prefersReducedMotion()) {
          ctx.clock.pause();
          return;
        }
        time += Math.min(dt, 0.05);
      },
      render() {
        const W = surface.width;
        const H = surface.height;
        const lo = layout(W, H);
        plot.resize();
        colors = readAtomColors(surface.canvas);
        surface.begin();
        if (mode() !== 'ueben') sheet.leave();
        const m = mode();
        if (m === 'ueben') return drawQuiz(W, H);
        if (m === 'bronsted') {
          drawTransfer(lo.a);
          drawEquation(lo.b);
          drawRxCard(lo.c);
        } else if (m === 'leiter') {
          drawLadder(lo.a);
          drawLadderCard(lo.c);
        } else {
          drawEqPlot();
          drawEqParticles(lo.b);
          drawEqCard(lo.c);
        }
      },
      destroy: () => surface.destroy(),
    };
  },
});
