import { defineSimulation, drawCard, Plot, prefersReducedMotion, roundRect, Surface, withAlpha, type Rect } from '../../../sim-core';
import { drawSphere, drawSphereShadow, mixColor, type ChemTheme } from '../../../sim-core/chem';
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
  layout: { aspect: 1.55, aspectNarrow: 0.6 },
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
    { key: 'k', label: L('lg K', 'lg K') },
    { key: 'pk', label: L('pK_S', 'pK_a') },
    { key: 'a', label: L('α (A / B)', 'α (A / B)') },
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
    surface.autoZoom(720, 460);
    const p = ctx.params;
    const num = (x: number, d = 2) => ctx.fmt.num(x, d);
    const tx = (de: string, en: string) => (ctx.lang === 'de' ? de : en);
    const th = (): ChemTheme => ctx.theme;
    const mode = () => p.mode as Mode;
    const wideOf = (w: number, h: number) => w >= 600 && w / h >= 1.1;
    const pKname = () => tx('pK_S', 'pK_a');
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

    function layout(w: number, h: number): { a: Rect; b: Rect; c: Rect } {
      const wide = wideOf(w, h);
      const m = mode();
      const cw = Math.max(250, Math.min(290, Math.round(w * 0.37)));
      if (m === 'bronsted') {
        if (wide) {
          const h1 = Math.round(h * 0.6);
          return { a: { x: 0, y: 0, w: w - cw, h: h1 }, b: { x: 0, y: h1, w: w - cw, h: h - h1 }, c: { x: w - cw, y: 0, w: cw, h } };
        }
        const h1 = Math.round(h * 0.3);
        const h2 = Math.round(h * 0.22);
        return { a: { x: 0, y: 0, w, h: h1 }, b: { x: 0, y: h1, w, h: h2 }, c: { x: 0, y: h1 + h2, w, h: h - h1 - h2 } };
      }
      if (m === 'leiter') {
        if (wide) return { a: { x: 0, y: 0, w: w - cw, h }, b: { x: 0, y: 0, w: 1, h: 1 }, c: { x: w - cw, y: 0, w: cw, h } };
        const h1 = Math.round(h * 0.6);
        return { a: { x: 0, y: 0, w, h: h1 }, b: { x: 0, y: 0, w: 1, h: 1 }, c: { x: 0, y: h1, w, h: h - h1 } };
      }
      if (m === 'gleichgewicht') {
        if (wide) {
          const h1 = Math.round(h * 0.56);
          return { a: { x: 0, y: 0, w: w - cw, h: h1 }, b: { x: 0, y: h1, w: w - cw, h: h - h1 }, c: { x: w - cw, y: 0, w: cw, h } };
        }
        // Teilchenkästen bekommen genug Höhe für bis zu 20 Plaketten
        const h1 = Math.round(h * 0.3);
        const h2 = Math.round(h * 0.28);
        return { a: { x: 0, y: 0, w, h: h1 }, b: { x: 0, y: h1, w, h: h2 }, c: { x: 0, y: h1 + h2, w, h: h - h1 - h2 } };
      }
      const r = { x: 0, y: 0, w: 1, h: 1 };
      return { a: r, b: r, c: r };
    }

    const PAD = { left: 50, right: 14, top: 30, bottom: 30 };
    const hidden = { x: 0, y: 0, w: 1, h: 1 };
    const plot = new Plot(surface, {
      x: [0, 6],
      y: [0, 100],
      equalAspect: false,
      pan: false,
      zoom: false,
      controls: false,
      region: (w, h) => (mode() === 'gleichgewicht' ? layout(w, h).a : hidden),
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
      const box = { x: r.x + 8, y: r.y + 8, w: r.w - 16, h: r.h - 16 };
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

    /** Teilchen als runde Plakette mit Formel; Säure kräftig, Base heller. */
    function particle(label: string, x: number, y: number, color: string, acid: boolean, size = 13, maxH = Infinity): number {
      const g = surface.g;
      const t = th();
      g.save();
      g.font = `700 ${size}px ${t.font}`;
      // Schrift wird mindestens 11 px groß gezeichnet: Rand danach bemessen
      const fs = Math.max(11, size);
      const w = Math.max(fs * 2.6, g.measureText(label).width + Math.max(fs, size * 1.4));
      const h = Math.min(size * 2.3, maxH);
      g.fillStyle = acid ? color : mixColor(color, t.bg, 0.55);
      roundRect(g, x - w / 2, y - h / 2, w, h, h / 2);
      g.fill();
      g.strokeStyle = color;
      g.lineWidth = 2;
      g.stroke();
      g.fillStyle = acid ? '#ffffff' : t.text;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(label, x, y + 0.5);
      g.restore();
      return w;
    }

    function proton(x: number, y: number, r: number): void {
      const g = surface.g;
      const t = th();
      drawSphereShadow(g, x, y, r, t.dark);
      drawSphere(g, x, y, r, t.series[3]!, { dark: t.dark });
      g.save();
      g.fillStyle = '#ffffff';
      g.font = `700 ${Math.round(r * 0.95)}px ${t.font}`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText('H⁺', x, y + 0.5);
      g.restore();
    }

    /* -------------------------------------------------------------- */
    /* Protonenübergang                                               */
    /* -------------------------------------------------------------- */

    const ease = (u: number) => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));

    function drawTransfer(r: Rect): void {
      const g = surface.g;
      const t = th();
      const rx = reactionById(p.rx);
      const c1 = t.series[0]!;
      const c2 = t.series[1]!;
      const size = Math.max(11, Math.min(20, r.w / 24, r.h / 9));
      const cy = r.y + r.h * 0.55;
      const tt = prefersReducedMotion() ? 2.2 : time % CYCLE;
      // Phasen: Annähern 0–1, Übergang 1–1,8, Trennen 1,8–2,8, Halten
      const near = ease(tt) * (1 - ease(tt - 1.8));
      const jump = ease((tt - 1) / 0.8);
      const after = tt >= 1.8;
      const gap = r.w * (0.32 - 0.13 * near);
      const xa = r.x + r.w / 2 - gap / 2;
      const xb = r.x + r.w / 2 + gap / 2;
      const lift = -r.h * 0.12 * Math.sin(Math.PI * Math.min(1, Math.max(0, jump)));
      // Teilchen
      const wa = particle(after ? rx.base1 : rx.acid1, xa, cy, c1, !after, size);
      const wb = particle(after ? rx.acid2 : rx.base2, xb, cy, c2, after, size);
      // Proton
      if (tt < 1.8) {
        const x0 = xa + wa / 2 - size * 0.2;
        const x1 = xb - wb / 2 + size * 0.2;
        proton(x0 + (x1 - x0) * jump, cy - size * 1.1 + lift, size * 0.8);
      } else proton(xb - wb / 2 + size * 0.2, cy - size * 1.1, size * 0.8);
      // Beschriftung der Rollen
      g.save();
      g.font = `600 ${size - 2}px ${t.font}`;
      g.textAlign = 'center';
      g.textBaseline = 'top';
      // Beide Rollen nebeneinander, ohne sich zu überdecken: links bis zur Mitte,
      // rechts ab der Mitte; zu lange Angaben zweizeilig („Säure 1“ / „(Donator)“)
      const mid = r.x + r.w / 2;
      const roleY = cy + size * 1.5;
      const role = (label: string, x: number, color: string, left: boolean) => {
        g.fillStyle = color;
        const room = left ? mid - 6 - (r.x + 4) : r.x + r.w - 4 - (mid + 6);
        const lines = g.measureText(label).width <= room ? [label] : label.split(' (').map((s, k) => (k ? `(${s}` : s));
        lines.forEach((ln, k) => {
          const half = g.measureText(ln).width / 2;
          const cx = left ? Math.max(r.x + 4 + half, Math.min(x, mid - 6 - half)) : Math.min(r.x + r.w - 4 - half, Math.max(x, mid + 6 + half));
          g.fillText(ln, cx, roleY + k * (size + 1));
        });
      };
      role(after ? tx('Base 1', 'base 1') : tx('Säure 1 (Donator)', 'acid 1 (donor)'), xa, c1, true);
      role(after ? tx('Säure 2', 'acid 2') : tx('Base 2 (Akzeptor)', 'base 2 (acceptor)'), xb, c2, false);
      g.fillStyle = t.muted;
      g.font = `600 11px ${t.font}`;
      g.textBaseline = 'top';
      g.fillText(after ? tx('nach dem Protonenübergang', 'after the proton transfer') : tx('vor dem Protonenübergang', 'before the proton transfer'), r.x + r.w / 2, r.y + 8);
      g.restore();
    }

    /** Gleichung mit Klammern für die beiden Säure-Base-Paare. */
    function drawEquation(r: Rect): void {
      const g = surface.g;
      const t = th();
      const rx = reactionById(p.rx);
      const s = side(rx);
      const arrow = s === 'right' && lgK(rx) > 4 ? '→' : '⇌';
      const ph = rx.phases;
      const st = (i: number) => (ph && ph[i] ? `(${ph[i]})` : '');
      const parts = [
        { text: rx.acid1 + st(0), color: t.series[0]!, role: tx('Säure 1', 'acid 1') },
        { text: '+', color: t.text, role: '' },
        { text: rx.base2 + st(1), color: t.series[1]!, role: tx('Base 2', 'base 2') },
        { text: arrow, color: t.text, role: '' },
        { text: rx.base1 + st(2), color: t.series[0]!, role: tx('Base 1', 'base 1') },
        { text: '+', color: t.text, role: '' },
        { text: rx.acid2 + st(3), color: t.series[1]!, role: tx('Säure 2', 'acid 2') },
      ];
      let fs = r.w < 420 ? 14 : 17;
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
      const y = r.y + 14;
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
      g.font = `600 ${Math.max(9, fs - 6)}px ${t.font}`;
      g.textAlign = 'center';
      parts.forEach((q, i) => {
        if (!q.role) return;
        g.fillStyle = q.color;
        g.fillText(q.role, centers[i]!, y + fs + 4);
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
        g.font = `600 10.5px ${t.font}`;
        g.textBaseline = 'top';
        g.fillText(label, (centers[i]! + centers[j]!) / 2, yy + 3);
      };
      const yb = y + fs + 24;
      bracket(0, 4, yb, t.series[0]!, tx(`Paar 1: ${pairById(rx.pair1).acid}/${pairById(rx.pair1).base}`, `pair 1: ${pairById(rx.pair1).acid}/${pairById(rx.pair1).base}`));
      if (yb + 40 < r.y + r.h) bracket(2, 6, yb + 30, t.series[1]!, tx(`Paar 2: ${pairById(rx.pair2).acid}/${pairById(rx.pair2).base}`, `pair 2: ${pairById(rx.pair2).acid}/${pairById(rx.pair2).base}`));
      g.restore();
    }

    function drawRxCard(r: Rect): void {
      const t = th();
      const rx = reactionById(p.rx);
      const p1 = pairById(rx.pair1);
      const p2 = pairById(rx.pair2);
      const k = lgK(rx);
      const w = card(r, t.series[0]!);
      w.line(rx.title[ctx.lang], t.text, 700, 12.5);
      w.line(rx.note[ctx.lang], t.text, 500, 11.5);
      w.y += 4;
      w.line(tx('Säure = Protonendonator, Base = Protonenakzeptor (Brønsted).', 'Acid = proton donor, base = proton acceptor (Brønsted).'), t.muted, 600, 11);
      w.line(tx('Aus einer Säure wird durch Abgabe von H⁺ ihre korrespondierende Base.', 'Giving up H⁺ turns an acid into its conjugate base.'), t.muted, 500, 11);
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
      w.done();
    }

    /* -------------------------------------------------------------- */
    /* pK_S-Leiter                                                    */
    /* -------------------------------------------------------------- */

    function drawLadder(r: Rect): void {
      const g = surface.g;
      const t = th();
      const n = PAIRS.length;
      const top = r.y + 34;
      const bottom = r.y + r.h - 12;
      const rowH = (bottom - top) / n;
      const fs = Math.max(9.5, Math.min(13, rowH * 0.5));
      const xAcid = r.x + 34 + (r.w - 68) * 0.18;
      const xArrow = r.x + 34 + (r.w - 68) * 0.38;
      const xBase = r.x + 34 + (r.w - 68) * 0.58;
      const xPk = r.x + 34 + (r.w - 68) * 0.84;
      g.save();
      g.textBaseline = 'middle';
      g.font = `700 11px ${t.font}`;
      g.fillStyle = t.muted;
      g.textAlign = 'center';
      g.fillText(tx('Säure', 'acid'), xAcid, r.y + 14);
      g.fillText(pKname(), xPk, r.y + 14);
      g.fillText(tx('korresp. Base', 'conj. base'), xBase, r.y + 14);
      PAIRS.forEach((pr, i) => {
        const y = top + rowH * (i + 0.5);
        const on = pr.id === p.ac;
        const st = strength(pr.pKa);
        const band = st === 'veryStrong' ? t.series[3]! : st === 'strong' ? t.series[4]! : st === 'weak' ? t.series[0]! : t.series[2]!;
        g.fillStyle = withAlpha(band, on ? 0.3 : i % 2 ? 0.08 : 0.13);
        g.fillRect(r.x + 34, y - rowH / 2, r.w - 68, rowH);
        if (on) {
          g.strokeStyle = band;
          g.lineWidth = 2;
          g.strokeRect(r.x + 34, y - rowH / 2 + 1, r.w - 68, rowH - 2);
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
        g.font = `700 10.5px ${t.font}`;
        g.textAlign = 'center';
        g.fillText(label, 0, 0);
        g.restore();
      };
      arrow(r.x + 24, bottom - 6, top + 6, t.series[3]!, tx('Säurestärke nimmt zu', 'acid strength increases'));
      arrow(r.x + r.w - 22, top + 6, bottom - 6, t.series[2]!, tx('Basenstärke nimmt zu', 'base strength increases'));
      g.restore();
    }

    function drawLadderCard(r: Rect): void {
      const t = th();
      const pr = pairById(p.ac);
      const w = card(r, t.series[0]!);
      w.line(`${pr.name[ctx.lang]}: ${pr.acid} ⇌ H⁺ + ${pr.base}`, t.text, 700, 12.5);
      w.line(`${pKname()} = ${num(pr.pKa, 2)} · K = ${sci(fromP(pr.pKa))} mol/L`, t.series[0]!, 700, 12);
      w.line(`${pKbname()}(${pr.base}) = 14 − ${num(pr.pKa, 2)} = ${num(pKb(pr.pKa), 2)}`, t.series[2]!, 700, 12);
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
      w.done();
    }

    /* -------------------------------------------------------------- */
    /* Protolysegleichgewicht                                         */
    /* -------------------------------------------------------------- */

    function setupEqPlot(): void {
      plot.setAxes({ x: { label: 'lg c₀', minStep: 1, format: (v) => num(v - XOFF, 0) }, y: { label: tx('α in %', 'α in %'), minStep: 20, format: (v) => num(v, 0) } });
      plot.setRangePadded([-6 + XOFF, XOFF], [0, 100], PAD);
    }

    function drawEqPlot(): void {
      const t = th();
      const ids = [p.a1, p.a2];
      const cols = [t.series[3]!, t.series[0]!];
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
      g.font = `500 11px ${t.font}`;
      g.fillStyle = t.muted;
      g.textAlign = 'center';
      g.textBaseline = 'top';
      g.fillText(num(-6, 0), ox, oy + 6);
      g.font = `700 11px ${t.font}`;
      g.textAlign = 'right';
      g.textBaseline = 'top';
      ids.forEach((id, k) => {
        g.fillStyle = cols[k]!;
        g.fillText(`${k === 0 ? 'A' : 'B'}: ${pairById(id).acid} (${pKname()} ${num(pairById(id).pKa, 2)})`, r.x + r.w - 6, r.y + r.h * 0.42 + k * 15);
      });
      g.restore();
    }

    function drawPair(box: Rect, id: string, color: string, tag: string): void {
      const g = surface.g;
      const t = th();
      const pr = pairById(id);
      const a = alphaExact(pr.pKa, 10 ** p.lc);
      const N = 10;
      const ion = Math.round(a * N);
      g.save();
      g.fillStyle = withAlpha(t.text, t.dark ? 0.05 : 0.03);
      roundRect(g, box.x, box.y, box.w, box.h, 8);
      g.fill();
      g.strokeStyle = withAlpha(color, 0.7);
      g.lineWidth = 1.5;
      g.stroke();
      g.fillStyle = color;
      g.font = `700 11px ${t.font}`;
      g.textAlign = 'left';
      g.textBaseline = 'top';
      g.fillText(`${tag}: ${pr.acid}, α = ${num(a * 100, a < 0.01 ? 2 : 1)} %`, box.x + 8, box.y + 6);
      const items: string[] = [];
      for (let k = 0; k < N - ion; k++) items.push(pr.acid);
      for (let k = 0; k < ion; k++) items.push(pr.base, 'H₃O⁺');
      const r = rng(5);
      const order = items.map((_, i) => i).sort(() => r() - 0.5);
      const top = box.y + 24;
      // Spaltenzahl nach der breitesten Plakette, Schrift notfalls kleiner
      let size = 10.5;
      let cols = 3;
      let rows = 1;
      let ch = 0;
      for (; size >= 7; size -= 0.5) {
        g.font = `700 ${size}px ${t.font}`;
        const fs = Math.max(11, size);
        const pill = Math.max(...items.map((it) => Math.max(fs * 2.6, g.measureText(it).width + Math.max(fs, size * 1.4)))) + 5;
        cols = Math.max(1, Math.floor((box.w - 8) / pill));
        rows = Math.ceil(items.length / cols);
        ch = (box.y + box.h - top) / Math.max(1, rows);
        if (ch >= size * 2.4) break;
      }
      const cw = (box.w - 8) / cols;
      order.forEach((idx, slot) => {
        const label = items[idx]!;
        const isAcid = label === pr.acid;
        const isH = label === 'H₃O⁺';
        particle(label, box.x + 4 + ((slot % cols) + 0.5) * cw, top + (Math.floor(slot / cols) + 0.5) * ch, isH ? t.series[3]! : color, isAcid || isH, size, Math.max(15, ch - 2));
      });
      g.restore();
    }

    function drawEqParticles(r: Rect): void {
      const t = th();
      const half = (r.w - 24) / 2;
      drawPair({ x: r.x + 8, y: r.y + 6, w: half, h: r.h - 12 }, p.a1, t.series[3]!, 'A');
      drawPair({ x: r.x + 16 + half, y: r.y + 6, w: half, h: r.h - 12 }, p.a2, t.series[0]!, 'B');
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
        w.line(`${tag}: ${pr.acid} · ${pKname()} ${num(pr.pKa, 2)} · pH ${num(acidPH(pr.pKa, c), 2)} · α ${num(a * 100, a < 0.01 ? 2 : 1)} %`, color, 700, 11.5);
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
      const g = surface.g;
      const t = th();
      const narrow = W < 600;
      const pad = narrow ? 18 : 32;
      const maxW = Math.min(W - 2 * pad, 760);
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
      y = wrapText(task.text[ctx.lang], pad, y, maxW, fs * 1.35) + 4;
      if (task.choices) {
        g.font = `600 ${fs - 2}px ${t.font}`;
        task.choices.forEach((c, i) => {
          g.fillStyle = t.series[4]!;
          y = wrapText(`(${i + 1})  ${c[ctx.lang]}`, pad + 10, y, maxW - 10, (fs - 2) * 1.4);
        });
        y += 4;
      }
      g.font = `500 ${narrow ? 13 : 15}px ${t.font}`;
      g.fillStyle = t.muted;
      const ans = p.qa.trim();
      y = wrapText(ans ? `${tx('Deine Antwort', 'Your answer')}: ${ans}${task.unit ? ` ${task.unit}` : ''}` : tx('Gib deine Antwort unten ein und tippe auf „Prüfen“.', 'Enter your answer below and tap “Check”.'), pad, y, maxW, (narrow ? 13 : 15) * 1.35) + 6;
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
          wrapText(task.solution[ctx.lang], pad, y, maxW, (narrow ? 13 : 14) * 1.4);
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
    /* Anzeigen                                                       */
    /* -------------------------------------------------------------- */

    function updateReadouts(): void {
      for (const k of ['k', 'pk', 'a']) ctx.readout(k, null);
      const m = mode();
      if (m === 'bronsted') ctx.readout('k', num(lgK(reactionById(p.rx)), 2));
      else if (m === 'leiter') ctx.readout('pk', num(pairById(p.ac).pKa, 2));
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
        surface.begin();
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
