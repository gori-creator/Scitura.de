import { defineSimulation, drawCard, drawImageFit, roundRect, Surface, TaskSheet, withAlpha, type Rect } from '../../../sim-core';
import {
  atomColor,
  drawBeaker,
  drawCrystalSolid,
  drawDigitalBalance,
  drawIon,
  drawLabBench,
  drawPipette,
  drawSphere,
  drawVolumetricFlask,
  ionRadiusPm,
  formulaText,
  mixColor,
  readAtomColors,
  type AtomColors,
  type ChemTheme,
} from '../../../sim-core/chem';
import { checkTask, dilute, EVERYDAY, makeTask, num, smart, solution, soluteById, SOLUTES, tintStrength, type ConcTask, type Solute } from './model';

const L = (de: string, en: string) => ({ de, en });

type Mode = 'ansetzen' | 'verduennen' | 'alltag' | 'ueben';

/** Farbe von Wasser (farblose Lösung) */
const WATER = '#8cc2ee';

/** Ionenpaar (Kation, Anion) der gelösten Stoffe für die Lupe; ohne Eintrag: Molekül (Zucker). */
const PARTS: Record<string, { cation: { ion: string; charge: number }; anion: { ion: string; charge: number } }> = {
  kochsalz: { cation: { ion: 'Na', charge: 1 }, anion: { ion: 'Cl', charge: -1 } },
  kupfersulfat: { cation: { ion: 'Cu', charge: 2 }, anion: { ion: 'SO4', charge: -2 } },
  permanganat: { cation: { ion: 'K', charge: 1 }, anion: { ion: 'MnO4', charge: -1 } },
  natronlauge: { cation: { ion: 'Na', charge: 1 }, anion: { ion: 'OH', charge: -1 } },
};

/**
 * Konzentration: Lösungen ansetzen, verdünnen, Konzentrationen im Alltag,
 * Aufgaben.
 */
export default defineSimulation({
  id: 'konzentration',
  layout: { aspect: 1.42, aspectNarrow: 0.56 },
  images: {
    bench: 'labortisch.webp',
    balance: 'digitalwaage.webp',
    infusion: 'infusionsbeutel.webp',
    meer: 'kreislauf-meer.webp',
    essig: 'essig.webp',
    cola: 'cola.webp',
    totesmeer: 'totes-meer.webp',
  },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'ansetzen', label: L('Lösung ansetzen', 'Make a solution') },
        { value: 'verduennen', label: L('Verdünnen', 'Dilute') },
        { value: 'alltag', label: L('Konzentrationen im Alltag', 'Everyday concentrations') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'ansetzen',
    },
    {
      key: 'stoff',
      type: 'choice',
      label: L('Gelöster Stoff', 'Solute'),
      options: SOLUTES.map((s) => ({ value: s.id, label: s.name })),
      default: 'kupfersulfat',
      visibleIf: (v) => v.mode === 'ansetzen' || v.mode === 'verduennen',
    },
    { key: 'm', type: 'number', label: L('Masse m', 'Mass m'), min: 0.1, max: 200, step: 0.1, default: 12.5, unit: 'g', visibleIf: (v) => v.mode === 'ansetzen' },
    { key: 'V', type: 'number', label: L('Volumen V der Lösung', 'Volume V of solution'), min: 50, max: 1000, step: 10, default: 250, unit: 'mL', visibleIf: (v) => v.mode === 'ansetzen' },
    { key: 'c1', type: 'number', label: L('Ausgangslösung c₁', 'Stock solution c₁'), min: 0.01, max: 2, step: 0.01, default: 0.5, unit: 'mol/L', visibleIf: (v) => v.mode === 'verduennen' },
    { key: 'v1', type: 'number', label: L('Pipette V₁', 'Pipette V₁'), min: 1, max: 100, step: 1, default: 10, unit: 'mL', visibleIf: (v) => v.mode === 'verduennen' },
    { key: 'v2', type: 'number', label: L('Auffüllen auf V₂', 'Make up to V₂'), min: 10, max: 1000, step: 10, default: 100, unit: 'mL', visibleIf: (v) => v.mode === 'verduennen' },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 12, placeholder: L('eine Zahl', 'a number'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  actions: [
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'next', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'ansetzen'
      ? L('Abwiegen, im Messkolben lösen und bis zur Ringmarke mit Wasser auffüllen. Die Konzentration sagt, wie viel Stoff in einem Liter Lösung steckt.', 'Weigh, dissolve in a volumetric flask and fill with water up to the ring mark. The concentration tells you how much substance is in one litre of solution.')
      : v.mode === 'verduennen'
        ? L('Beim Verdünnen bleibt die Stoffmenge gleich – sie verteilt sich nur auf mehr Wasser.', 'When diluting, the amount of substance stays the same – it just spreads through more water.')
        : v.mode === 'alltag'
          ? L('Gerundete Richtwerte. Die Skala ist logarithmisch: Jeder Strich ist zehnmal so viel.', 'Rounded typical values. The scale is logarithmic: each mark is ten times as much.')
          : L('Achte auf die Einheiten: 1 L = 1000 mL. Bei Auswahlaufgaben gibst du die Nummer ein.', 'Watch the units: 1 L = 1000 mL. For choice tasks, enter the number.'),
  readouts: [
    { key: 'beta', label: L('Massenkonzentration β', 'Mass concentration β') },
    { key: 'c', label: L('Stoffmengenkonzentration c', 'Molar concentration c') },
    { key: 'n', label: L('Stoffmenge n', 'Amount n') },
  ],
  presets: [
    { id: 'cu', label: L('Kupfersulfat-Lösung 0,2 mol/L', 'Copper sulfate 0.2 mol/L'), values: { mode: 'ansetzen', stoff: 'kupfersulfat', m: 12.5, V: 250 } },
    { id: 'nacl', label: L('Infusion: 9 g Kochsalz in 1 L', 'Saline: 9 g salt in 1 L'), values: { mode: 'ansetzen', stoff: 'kochsalz', m: 9, V: 1000 } },
    { id: 'sugar', label: L('Cola: 106 g Zucker in 1 L', 'Cola: 106 g sugar in 1 L'), values: { mode: 'ansetzen', stoff: 'zucker', m: 106, V: 1000 } },
    { id: 'salt2', label: L('Zu viel Salz', 'Too much salt'), values: { mode: 'ansetzen', stoff: 'kochsalz', m: 100, V: 250 } },
    { id: 'dil10', label: L('Verdünnen 1 : 10', 'Dilute 1 : 10'), values: { mode: 'verduennen', stoff: 'kupfersulfat', c1: 0.5, v1: 10, v2: 100 } },
    { id: 'kmno4', label: L('Permanganat stark verdünnen', 'Dilute permanganate strongly'), values: { mode: 'verduennen', stoff: 'permanganat', c1: 0.01, v1: 5, v2: 1000 } },
    { id: 'life', label: L('Alltag', 'Everyday life'), values: { mode: 'alltag' } },
    { id: 'quiz', label: L('Üben', 'Practice'), values: { mode: 'ueben', qn: 1, qa: '' } },
  ],
  strings: {
    de: {
      canvas: 'Konzentration',
      canvasMake: 'Waage mit abgewogenem Stoff, Messkolben mit der Lösung, Lupe mit den gelösten Teilchen und die Rechnung',
      canvasDilute: 'Ausgangslösung, Pipette und Messkolben mit der verdünnten Lösung, Lupen vorher und nachher',
      canvasLife: 'Balkendiagramm mit Konzentrationen aus dem Alltag',
      canvasQuiz: 'Übungsaufgabe zur Konzentration',
    },
    en: {
      canvas: 'Concentration',
      canvasMake: 'Balance with the weighed substance, volumetric flask with the solution, magnifier with the dissolved particles and the calculation',
      canvasDilute: 'Stock solution, pipette and volumetric flask with the diluted solution, magnifiers before and after',
      canvasLife: 'Bar chart of everyday concentrations',
      canvasQuiz: 'Practice task on concentration',
    },
  },

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas'));
    const sheet = new TaskSheet(ctx, surface, (i) => ctx.set({ qa: String(i + 1) }));
    surface.autoZoom(720, 460);
    const p = ctx.params;
    const tx = (de: string, en: string) => (ctx.lang === 'de' ? de : en);
    const th = (): ChemTheme => ctx.theme;
    const mode = () => p.mode as Mode;
    const lang = () => ctx.lang;
    let colors: AtomColors = readAtomColors();

    let task: ConcTask = makeTask(1);
    let verdict: boolean | null = null;
    let tries = 0;
    let badInput = false;
    let score = { right: 0, all: 0 };

    /* -------------------------------------------------------------- */
    /* Zeichenhilfen                                                  */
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

    function text(t: string, x: number, y: number, o: { color?: string; size?: number; weight?: number; align?: CanvasTextAlign; base?: CanvasTextBaseline } = {}): void {
      const g = surface.g;
      g.save();
      g.font = `${o.weight ?? 600} ${o.size ?? 12}px ${th().font}`;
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
      return w > maxW ? Math.max(8, Math.floor((size * maxW) / w)) : size;
    }

    type Photo = (CanvasImageSource & { width: number; height: number }) | null;
    const image = (key: string): Photo => ctx.images.get(key) as Photo;

    /** Beschriftung auf heller Plakette, lesbar auf jedem Hintergrund */
    function pill(s: string, x: number, y: number, o: { color?: string; size?: number; align?: 'left' | 'center' | 'right'; maxW?: number } = {}): void {
      const g = surface.g;
      const size = o.maxW ? Math.max(11, fitSize(s, o.size ?? 13, 700, o.maxW)) : (o.size ?? 13);
      g.save();
      g.font = `700 ${size}px ${th().font}`;
      const w = g.measureText(s).width + size * 1.1;
      const x0 = o.align === 'left' ? x : o.align === 'right' ? x - w : x - w / 2;
      roundRect(g, x0, y - size * 0.85, w, size * 1.7, size * 0.85);
      g.fillStyle = withAlpha(th().dark ? '#0f1624' : '#ffffff', 0.92);
      g.fill();
      g.fillStyle = o.color ?? th().text;
      g.textAlign = 'left';
      g.textBaseline = 'middle';
      g.fillText(s, x0 + size * 0.55, y + 0.5);
      g.restore();
    }

    /** Labortisch in abgerundeter Bühne; schneidet auf die Bühne zu (Aufrufer: save/restore) */
    function bench(r: Rect, edge: number): void {
      const g = surface.g;
      roundRect(g, r.x, r.y, r.w, r.h, 12);
      g.clip();
      drawLabBench(g, { ...r, top: edge, theme: th(), image: image('bench') });
    }

    /** Bühne links (schmal: oben) und Rechenkarte daneben */
    function split(W: number, H: number, wide: number, tall: number): { lab: Rect; card: Rect } {
      const pad = 8;
      if (W < 600) {
        const h = Math.round(H * tall) - pad;
        return { lab: { x: pad, y: pad, w: W - 2 * pad, h }, card: { x: pad, y: pad + h + 10, w: W - 2 * pad, h: H - h - 10 - 2 * pad } };
      }
      const w = Math.round(W * wide) - pad;
      return { lab: { x: pad, y: pad, w, h: H - 2 * pad }, card: { x: pad + w + 12, y: pad, w: W - w - 12 - 2 * pad, h: H - 2 * pad } };
    }

    const sub = (f: string) => {
      try {
        return formulaText(f);
      } catch {
        return f;
      }
    };

    function rnd(seed: number): () => number {
      let s = seed * 9301 + 49297;
      return () => {
        s = (s * 16807) % 2147483647;
        return s / 2147483647;
      };
    }

    /** Farbe der Lösung */
    function liquidOf(s: Solute, c: number): string {
      const k = tintStrength(s, c);
      if (!s.tint) return withAlpha(WATER, 0.4);
      return withAlpha(mixColor(WATER, s.tint, Math.min(1, 0.15 + 0.85 * k)), 0.4 + 0.5 * k);
    }

    /** Anzahl gezeichneter Teilchen in der Lupe */
    const zoomCount = (c: number) => (c <= 0 ? 0 : Math.max(1, Math.min(90, Math.round(c * 40))));

    /** Lupe: Wasser als kleine Punkte, gelöste Teilchen als Kugeln */
    function drawZoom(s: Solute, c: number, cx: number, cy: number, R: number, title: string): void {
      const g = surface.g;
      const t = th();
      g.save();
      g.beginPath();
      g.arc(cx, cy, R, 0, Math.PI * 2);
      const back = g.createRadialGradient(cx - R * 0.3, cy - R * 0.4, R * 0.1, cx, cy, R);
      back.addColorStop(0, t.dark ? '#26364c' : '#ffffff');
      back.addColorStop(1, t.dark ? '#0f1827' : '#dbe7f3');
      g.fillStyle = back;
      g.fill();
      g.fillStyle = liquidOf(s, c);
      g.globalAlpha = 0.6;
      g.fill();
      g.globalAlpha = 1;
      g.clip();
      const rand = rnd(7);
      // Wasser
      g.fillStyle = withAlpha(mixColor(WATER, t.text, 0.25), 0.35);
      for (let i = 0; i < 160; i++) {
        const a = rand() * Math.PI * 2;
        const d = Math.sqrt(rand()) * R;
        g.beginPath();
        g.arc(cx + Math.cos(a) * d, cy + Math.sin(a) * d, R * 0.025, 0, Math.PI * 2);
        g.fill();
      }
      // gelöste Teilchen
      const parts = s.ions ? PARTS[s.id] : undefined;
      const n = zoomCount(c);
      const r = R * (s.ions ? 0.085 : 0.11);
      const R2 = rnd(19);
      // Permanganat: Mn in der Farbe der Lösung (Kernfarben kennen kein violettes Metall)
      const anionColors = s.id === 'permanganat' && s.tint ? { ...colors, metal: s.tint } : colors;
      const sized = (ion: string, charge: number) => r * Math.max(0.8, Math.min(1.45, ionRadiusPm(ion, charge) / 130));
      for (let i = 0; i < n; i++) {
        const a = R2() * Math.PI * 2;
        const d = Math.sqrt(R2()) * (R - r * 3.4);
        const x = cx + Math.cos(a) * d;
        const y = cy + Math.sin(a) * d;
        if (parts) {
          // Formeleinheit als Ionenpaar: Kation und Anion dicht nebeneinander
          const b = R2() * Math.PI * 2;
          const rc = sized(parts.cation.ion, parts.cation.charge);
          const ra = sized(parts.anion.ion, parts.anion.charge);
          const off = (rc + ra) * 1.1;
          // heller Hof (Themefarbe), damit Ionen auf gleichfarbiger Lösung klar erkennbar bleiben
          g.fillStyle = withAlpha(t.bg, 0.7);
          for (const [hx, hy, hr] of [[x, y, rc], [x + Math.cos(b) * off, y + Math.sin(b) * off, ra]] as const) {
            g.beginPath();
            g.arc(hx, hy, hr * 1.22, 0, Math.PI * 2);
            g.fill();
          }
          drawIon(g, { ion: parts.cation.ion, charge: parts.cation.charge, x, y, radius: rc, colors, theme: t });
          drawIon(g, { ion: parts.anion.ion, charge: parts.anion.charge, x: x + Math.cos(b) * off, y: y + Math.sin(b) * off, radius: ra, colors: anionColors, theme: t, angle: b * 3, spin: i });
        } else {
          // Zuckermolekül als kleiner Haufen
          for (let k = 0; k < 4; k++) drawSphere(g, x + Math.cos(k * 1.6) * r * 0.6, y + Math.sin(k * 1.6) * r * 0.6, r * 0.55, atomColor(colors, k % 2 ? 'O' : 'C'), { dark: t.dark });
        }
      }
      g.restore();
      g.save();
      g.strokeStyle = t.dark ? '#7d8da3' : '#8794a6';
      g.lineWidth = 5;
      g.beginPath();
      g.arc(cx, cy, R, 0, Math.PI * 2);
      g.stroke();
      g.restore();
      pill(title, cx, cy + R + 2, { size: 12.5, color: t.muted });
    }

    /** Haufen kleiner Kristalle auf der Waagschale (Salz: klare Würfel, Zucker: gekörnte Würfel) */
    function drawGrains(s: Solute, x: number, y: number, w: number, frac: number): void {
      const g = surface.g;
      const ww = w * (0.35 + 0.65 * frac);
      const h = ww * 0.42;
      const R = rnd(11);
      const n = Math.round(16 + 34 * frac);
      const size = Math.max(5, ww / 8.5);
      const grains: { px: number; py: number; yaw: number }[] = [];
      for (let k = 0; k < n; k++) {
        const u = R();
        const v = R();
        const prof = 1 - Math.pow(Math.abs(u - 0.5) * 2, 2);
        grains.push({
          px: x - ww / 2 + size * 0.5 + u * (ww - size),
          py: y - size * 0.5 - v * Math.max(0, h * prof - size * 0.5),
          yaw: 0.2 + R() * 1.2,
        });
      }
      // hintere (obere) Kristalle zuerst, die vorderen überdecken sie
      grains.sort((a, b) => a.py - b.py);
      for (const q of grains) {
        drawCrystalSolid(g, { kind: s.ions ? 'salt' : 'sugar', x: q.px, y: q.py, size, theme: th(), color: s.grain, shadow: false, yaw: q.yaw, pitch: 0.42, seed: 5 });
      }
    }

    function arrow(x1: number, y1: number, x2: number, y2: number, label?: string): void {
      const g = surface.g;
      const t = th();
      g.save();
      g.strokeStyle = t.series[0]!;
      g.fillStyle = t.series[0]!;
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(x1, y1);
      g.lineTo(x2 - 8, y2);
      g.stroke();
      g.beginPath();
      g.moveTo(x2, y2);
      g.lineTo(x2 - 9, y2 - 5);
      g.lineTo(x2 - 9, y2 + 5);
      g.closePath();
      g.fill();
      g.restore();
      if (label) pill(label, (x1 + x2) / 2, y1 - 15, { size: 12.5 });
    }

    /** Rechenkarte mit Zeilen (Überschrift + Formelzeile) */
    function drawSteps(card: Rect, rows: { head: string; body: string; color: string }[], note?: { text: string; color: string }): void {
      const g = surface.g;
      const t = th();
      drawCard(g, card, t, t.series[0]);
      const narrow = card.w < 400;
      const pad = narrow ? 13 : 16;
      const fs = narrow ? 13 : 14;
      const lh = Math.min(36, Math.max(17, (card.h - 2 * pad - (note ? 50 : 0)) / (rows.length * 2.2)));
      const maxW = card.w - 2 * pad;
      let y = card.y + pad + fs;
      for (const r of rows) {
        text(r.head, card.x + pad, y, { size: fs - 1, weight: 700, color: r.color });
        y += lh * 0.95;
        text(r.body, card.x + pad, y, { size: fitSize(r.body, fs + 1, 600, maxW), weight: 600 });
        y += lh * 1.25;
      }
      if (note) {
        g.font = `600 ${fs - 1}px ${t.font}`;
        g.fillStyle = note.color;
        g.textAlign = 'left';
        g.textBaseline = 'alphabetic';
        wrapText(note.text, card.x + pad, y, maxW, (fs - 1) * 1.4);
      }
    }

    /* -------------------------------------------------------------- */
    /* Ansicht: Lösung ansetzen                                        */
    /* -------------------------------------------------------------- */

    function drawMake(W: number, H: number): void {
      const g = surface.g;
      const t = th();
      const s = soluteById(p.stoff);
      const sol = solution(s, p.m, p.V);
      const narrow = W < 600;
      const { lab, card } = split(W, H, 0.53, 0.46);
      g.save();
      const floor = lab.y + lab.h - 16;
      bench(lab, floor - lab.h * 0.13);

      // Waage
      const bw = Math.min(lab.w * 0.46, 220);
      const bh = bw * 0.5;
      const bx = lab.x + 10 + bw / 2;
      const bal = drawDigitalBalance(g, { x: bx - bw / 2, y: floor - bh, w: bw, h: bh, theme: t, image: ctx.images.get('balance'), value: `${num(lang(), p.m, 1)} g` });
      drawGrains(s, bal.pan.x, bal.pan.y, bal.panWidth * 0.9, Math.min(1, Math.log10(1 + p.m) / Math.log10(201)));

      // Messkolben
      const fh = Math.min(lab.h - (narrow ? 56 : 60), (lab.w * 0.42) / 0.62) * (0.75 + 0.25 * Math.sqrt(p.V / 1000));
      const fx = lab.x + lab.w - lab.w * 0.23;
      drawVolumetricFlask(g, { x: fx, y: floor, h: fh, theme: t, level: 1, liquid: liquidOf(s, sol.c), volume: p.V, lang: lang() });
      if (sol.tooMuch) {
        // Bodensatz
        const R = rnd(3);
        g.save();
        g.fillStyle = s.grain;
        g.strokeStyle = withAlpha('#000000', 0.3);
        g.lineWidth = 0.5;
        const w = fh * 0.32;
        for (let i = 0; i < 60; i++) {
          const u = R();
          const x = fx - w / 2 + u * w;
          const y = floor - 3 - R() * 6 * (1 - Math.abs(u - 0.5) * 2);
          g.beginPath();
          g.rect(x - 1.6, y - 1.6, 3.2, 3.2);
          g.fill();
          g.stroke();
        }
        g.restore();
      }
      // Lupe über der Waage, blickt in den Kolben
      const free = floor - bh * 1.22 - 30 - lab.y - 44;
      const zr = Math.min(lab.w * 0.23, free / 2);
      const zx = lab.x + Math.max(14 + zr, narrow ? 64 : 0);
      const zy = lab.y + 44 + zr;
      const cone = g.createLinearGradient(fx, 0, zx, 0);
      cone.addColorStop(0, withAlpha(t.series[0]!, 0.35));
      cone.addColorStop(1, withAlpha(t.series[0]!, 0.08));
      g.fillStyle = cone;
      g.beginPath();
      g.moveTo(fx - fh * 0.1, floor - fh * 0.24);
      g.lineTo(zx + zr * 0.4, zy - zr * 0.92);
      g.lineTo(zx + zr * 0.4, zy + zr * 0.92);
      g.closePath();
      g.fill();
      drawZoom(s, sol.c, zx, zy, zr, tx('stark vergrößert', 'hugely magnified'));
      arrow(bx + bw * 0.44, floor - 5, fx - fh * 0.27, floor - 5);
      pill(tx('lösen, auffüllen', 'dissolve, fill up'), bx + bw * 0.52, floor - bh * 1.02 - 6, { size: 12, align: 'left' });
      pill(`${s.name[lang()]} (${sub(s.formula)})`, lab.x + 10, lab.y + 22, { align: 'left', size: narrow ? 14 : 16, maxW: lab.w * 0.62 });
      g.restore();

      const L1 = num(lang(), p.V / 1000, 3);
      drawSteps(
        card,
        [
          { head: tx('1  Abwiegen', '1  Weigh'), body: `m = ${num(lang(), p.m, 2)} g`, color: t.series[0]! },
          { head: tx('2  Auffüllen bis zur Marke', '2  Fill up to the mark'), body: `V = ${num(lang(), p.V, 0)} mL = ${L1} L`, color: t.series[1]! },
          { head: tx('3  Massenkonzentration', '3  Mass concentration'), body: `β = m / V = ${num(lang(), p.m, 2)} g : ${L1} L = ${smart(lang(), sol.beta)} g/L`, color: t.series[2]! },
          { head: tx('4  Stoffmenge', '4  Amount of substance'), body: `n = m / M = ${num(lang(), p.m, 2)} g : ${num(lang(), sol.M, 1)} g/mol = ${smart(lang(), sol.n)} mol`, color: t.series[4]! },
          { head: tx('5  Stoffmengenkonzentration', '5  Molar concentration'), body: `c = n / V = ${smart(lang(), sol.n)} mol : ${L1} L = ${smart(lang(), sol.c)} mol/L`, color: t.series[3]! },
        ],
        sol.tooMuch
          ? {
              text: tx(
                `Zu viel! Höchstens etwa ${num('de', (s.maxBeta * p.V) / 1000, 0)} g lösen sich in ${num('de', p.V, 0)} mL. Der Rest bleibt als Bodensatz liegen.`,
                `Too much! At most about ${num('en', (s.maxBeta * p.V) / 1000, 0)} g dissolve in ${num('en', p.V, 0)} mL. The rest stays at the bottom.`,
              ),
              color: t.series[3]!,
            }
          : s.formula.includes('·')
            ? { text: tx('Kupfersulfat wird als blaues Pentahydrat CuSO₄ · 5 H₂O abgewogen (M = 249,7 g/mol).', 'Copper sulfate is weighed as the blue pentahydrate CuSO₄ · 5 H₂O (M = 249.7 g/mol).'), color: t.muted }
            : undefined,
      );
    }

    /* -------------------------------------------------------------- */
    /* Ansicht: Verdünnen                                              */
    /* -------------------------------------------------------------- */

    function drawDilute(W: number, H: number): void {
      const g = surface.g;
      const t = th();
      const s = soluteById(p.stoff);
      const d = dilute(p.c1, p.v1, p.v2);
      const narrow = W < 600;
      const { lab, card } = split(W, H, 0.56, 0.54);
      g.save();
      const floor = lab.y + lab.h - 40;
      bench(lab, floor - lab.h * 0.08);

      // Lupen vorher / nachher über den Gefäßen
      const zr = narrow ? Math.min(lab.h * 0.17, lab.w * 0.17) : Math.min(lab.w * 0.17, lab.h * 0.18);
      const zy = lab.y + zr + 10;
      const lowTop = zy + zr + 34;

      // Messkolben mit verdünnter Lösung
      const fh = Math.min(floor - lowTop, (lab.w * 0.4) / 0.62) * (0.72 + 0.28 * Math.sqrt(p.v2 / 1000));
      const fx = lab.x + lab.w * 0.79;
      // Ausgangslösung im Becherglas
      const bh = Math.min((floor - lowTop) * 0.6, 150);
      const bx = lab.x + 14 + bh * 0.39;
      drawBeaker(g, { x: bx, y: floor, h: bh, theme: t, level: 0.7, liquid: liquidOf(s, d.c1), marks: false });

      // Pipette
      const ph = Math.min(floor - lowTop, 260);
      const px = (bx + bh * 0.39 + fx - fh * 0.26) / 2;
      drawPipette(g, { x: px, top: floor - ph - 4, h: ph, theme: t, level: Math.min(1, 0.3 + 0.7 * (p.v1 / 100)), liquid: liquidOf(s, d.c1) });
      drawVolumetricFlask(g, { x: fx, y: floor, h: fh, theme: t, level: 1, liquid: liquidOf(s, d.c2), volume: d.V2, lang: lang() });
      drawZoom(s, d.c1, Math.max(lab.x + zr + 10, bx), zy, zr, tx('vorher', 'before'));
      drawZoom(s, d.c2, Math.min(lab.x + lab.w - zr - 10, fx), zy, zr, tx('nachher', 'after'));
      arrow(Math.max(lab.x + zr + 10, bx) + zr + 12, zy, Math.min(lab.x + lab.w - zr - 10, fx) - zr - 12, zy, tx('+ Wasser', '+ water'));
      const ly = lab.y + lab.h - 19;
      const ps = narrow ? 12 : 13.5;
      pill(`c₁ = ${smart(lang(), d.c1)} mol/L`, lab.x + 8, ly, { size: ps, align: 'left', maxW: lab.w * 0.3 });
      pill(`V₁ = ${num(lang(), p.v1, 0)} mL`, px, ly, { size: ps, maxW: lab.w * 0.22 });
      pill(`c₂ = ${smart(lang(), d.c2)} mol/L`, lab.x + lab.w - 8, ly, { size: ps, align: 'right', maxW: lab.w * 0.32 });
      g.restore();

      const cname = s.name[lang()];
      drawSteps(
        card,
        [
          { head: tx('1  Stoffmenge in der Pipette', '1  Amount in the pipette'), body: `n = c₁ · V₁ = ${smart(lang(), d.c1)} mol/L · ${num(lang(), p.v1 / 1000, 3)} L = ${smart(lang(), d.n)} mol`, color: t.series[0]! },
          { head: tx('2  Auffüllen – n bleibt gleich', '2  Fill up – n stays the same'), body: `V₂ = ${num(lang(), d.V2, 0)} mL (+ ${num(lang(), d.water, 0)} mL ${tx('Wasser', 'water')})`, color: t.series[1]! },
          { head: tx('3  Neue Konzentration', '3  New concentration'), body: `c₂ = n / V₂ = ${smart(lang(), d.n)} mol : ${num(lang(), d.V2 / 1000, 3)} L = ${smart(lang(), d.c2)} mol/L`, color: t.series[2]! },
          { head: tx('Kurz', 'In short'), body: `c₁ · V₁ = c₂ · V₂`, color: t.series[4]! },
        ],
        {
          text: tx(
            `Verdünnungsfaktor ${smart('de', d.factor)}: Die ${cname}-Lösung ist danach ${smart('de', d.factor)}-mal so verdünnt.`,
            `Dilution factor ${smart('en', d.factor)}: the ${cname.toLowerCase()} solution is now ${smart('en', d.factor)} times as dilute.`,
          ),
          color: t.muted,
        },
      );
    }

    /* -------------------------------------------------------------- */
    /* Ansicht: Alltag                                                 */
    /* -------------------------------------------------------------- */

    function drawLife(W: number, H: number): void {
      const g = surface.g;
      const t = th();
      const narrow = W < 600;
      drawCard(g, { x: 8, y: 8, w: W - 16, h: H - 16 }, t, t.series[0]);
      const pad = narrow ? 20 : 26;
      const title = tx('Wie viel Gramm stecken in einem Liter?', 'How many grams are in one litre?');
      text(title, pad, pad + 16, { size: fitSize(title, narrow ? 17 : 20, 700, W - 2 * pad), weight: 700 });
      const top = pad + (narrow ? 30 : 34);
      const bottom = H - 42;
      const rowH = (bottom - top) / EVERYDAY.length;
      const labelW = narrow ? 0 : Math.min(260, W * 0.34);
      const x0 = pad + labelW + (narrow ? 14 : 0);
      const x1 = W - pad - (narrow ? 24 : 26);
      const lo = -1;
      const hi = 3;
      const X = (b: number) => x0 + ((Math.log10(b) - lo) / (hi - lo)) * (x1 - x0);
      // Gitter
      for (let e = lo; e <= hi; e++) {
        const x = X(10 ** e);
        g.save();
        g.strokeStyle = withAlpha(t.muted, 0.25);
        g.beginPath();
        g.moveTo(x, top - 4);
        g.lineTo(x, bottom);
        g.stroke();
        g.restore();
        text(`${num(lang(), 10 ** e, 1)} g/L`, x, bottom + 17, { align: 'center', size: 12, color: t.muted });
      }
      EVERYDAY.forEach((e, i) => {
        const y = top + i * rowH;
        const bh = Math.min(32, rowH * (narrow ? 0.38 : 0.55));
        const by = narrow ? y + rowH * 0.5 : y + (rowH - bh) / 2;
        // Foto zur Zeile: schmal rechts über dem Balken, breit links neben dem Namen
        const photo = ctx.images.get(e.id) as (CanvasImageSource & { width: number; height: number }) | null;
        const ts = photo ? (narrow ? Math.min(rowH * 0.46, 56) : Math.min(rowH - 6, 60)) : 0;
        if (photo) {
          if (narrow) drawImageFit(g, photo, { x: W - pad - ts * 1.4, y: y + 1, w: ts * 1.4, h: ts });
          else {
            g.save();
            roundRect(g, pad, y + (rowH - ts) / 2, ts * 1.4, ts, 6);
            g.clip();
            drawImageFit(g, photo, { x: pad, y: y + (rowH - ts) / 2, w: ts * 1.4, h: ts });
            g.restore();
          }
        }
        if (narrow) {
          const maxW = W - 2 * pad - ts * 1.4 - 6;
          const full = `${e.name[lang()]} · ${e.what[lang()]}`;
          const line = fitSize(full, 13, 700, maxW) < 12 ? `${e.name[lang()].split(' (')[0]!} · ${e.what[lang()]}` : full;
          text(line, pad, y + rowH * 0.42, { size: fitSize(line, 13, 700, maxW), weight: 700 });
        }
        else {
          // Klammerzusatz weglassen, wenn der Name sonst nicht in die Spalte passt
          const full = e.name[lang()];
          const name = fitSize(full, 13, 700, labelW - 16 - ts * 1.4) < 11 && full.includes(' (') ? full.split(' (')[0]! : full;
          text(name, x0 - 12, by + bh / 2 - 1, { align: 'right', size: fitSize(name, 13, 700, labelW - 16 - ts * 1.4), weight: 700 });
          text(e.what[lang()], x0 - 12, by + bh / 2 + 13, { align: 'right', size: 12, color: t.muted });
        }
        const w = X(e.beta) - x0;
        g.save();
        const col = t.series[i % 2 ? 1 : 0]!;
        const fill = g.createLinearGradient(x0, 0, x0 + w, 0);
        fill.addColorStop(0, withAlpha(col, 0.55));
        fill.addColorStop(1, col);
        g.fillStyle = fill;
        roundRect(g, x0, by, w, bh, Math.min(8, bh / 2));
        g.fill();
        g.restore();
        const lbl = `${num(lang(), e.beta, e.beta < 10 ? 1 : 0)} g/L · ${smart(lang(), e.beta / e.M)} mol/L`;
        const inside = w > (narrow ? 148 : 170);
        text(lbl, inside ? x0 + w - 8 : x0 + w + 6, by + bh / 2 + 1, { align: inside ? 'right' : 'left', base: 'middle', size: narrow ? 12 : 13, weight: 700, color: inside ? (t.dark ? t.bg : '#ffffff') : t.text });
      });
    }

    /* -------------------------------------------------------------- */
    /* Üben                                                            */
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
      if (m === 'ansetzen') {
        const sol = solution(soluteById(p.stoff), p.m, p.V);
        ctx.readout('beta', `${smart(lang(), sol.beta)} g/L`);
        ctx.readout('c', `${smart(lang(), sol.c)} mol/L`);
        ctx.readout('n', `${smart(lang(), sol.n)} mol`);
      } else if (m === 'verduennen') {
        const d = dilute(p.c1, p.v1, p.v2);
        ctx.readout('beta', null);
        ctx.readout('c', `${smart(lang(), d.c2)} mol/L`);
        ctx.readout('n', `${smart(lang(), d.n)} mol`);
      } else {
        ctx.readout('beta', null);
        ctx.readout('c', null);
        ctx.readout('n', null);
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
        const m = mode();
        surface.canvas.setAttribute('aria-label', ctx.t(m === 'ansetzen' ? 'canvasMake' : m === 'verduennen' ? 'canvasDilute' : m === 'alltag' ? 'canvasLife' : 'canvasQuiz'));
        updateReadouts();
      },
      action(id) {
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
        const m = mode();
        if (m === 'ueben') return drawQuiz(W, H);
        if (m === 'alltag') return drawLife(W, H);
        if (m === 'verduennen') return drawDilute(W, H);
        drawMake(W, H);
      },
      destroy: () => surface.destroy(),
    };
  },
});
