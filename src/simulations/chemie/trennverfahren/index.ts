import { defineSimulation, drawCard, drawImageFit, prefersReducedMotion, roundRect, Surface, TaskSheet, withAlpha, type Rect } from '../../../sim-core';
import {
  drawBeaker,
  drawErlenmeyer,
  drawFlame,
  drawLabBench,
  drawSpiritBurner,
  drawThermometer,
  drawVessel,
  mixColor,
  roundProfile,
  type ChemTheme,
  type ProfilePoint,
} from '../../../sim-core/chem';
import {
  checkTask,
  comp,
  dissolvedOf,
  immiscible,
  isPure,
  liquidsOf,
  makeTask,
  METHOD_NAME,
  METHOD_PROPERTY,
  METHODS,
  mixKind,
  MIX_KIND_NAME,
  mixtureById,
  MIXTURES,
  shortestPlan,
  solved,
  startState,
  step,
  undissolvedOf,
  type CompId,
  type LabState,
  type MethodId,
  type SepTask,
  type StepResult,
} from './model';

const L = (de: string, en: string) => ({ de, en });

type Mode = 'labor' | 'uebersicht' | 'ueben';

/** Dauer eines Trennschritts in s */
const RUN_T = 5;

interface Run {
  method: MethodId;
  before: CompId[];
  result: StepResult;
  t: number;
}

/** Beispiel für die Übersicht */
const EXAMPLE: Record<MethodId, { de: string; en: string }> = {
  sieben: L('Kies und Sand', 'gravel and sand'),
  magnet: L('Eisen und Schwefel', 'iron and sulfur'),
  loesen: L('Sand und Salz: Salz löst sich', 'sand and salt: salt dissolves'),
  dekantieren: L('Sand in Wasser absetzen lassen', 'let sand settle in water'),
  filtrieren: L('Sand aus Wasser; Kaffeefilter', 'sand from water; coffee filter'),
  scheiden: L('Öl und Wasser', 'oil and water'),
  eindampfen: L('Salz aus Salzwasser (Saline)', 'salt from salt water (saltworks)'),
  destillieren: L('Alkohol aus Wein, Trinkwasser aus Meerwasser', 'alcohol from wine, drinking water from sea water'),
};

/**
 * Trennverfahren: ein Gemisch Schritt für Schritt in Reinstoffe trennen,
 * Übersicht der Verfahren, Aufgaben.
 */
export default defineSimulation({
  id: 'trennverfahren',
  animated: true,
  animatedIf: (v) => v.mode === 'labor',
  layout: { aspect: 1.42, aspectNarrow: 0.56 },
  images: {
    burner: 'spiritusbrenner.webp',
    bench: 'labortisch.webp',
    sieben: 'sieb-kies.webp',
    magnet: 'stabmagnet.webp',
    loesen: 'sand-salz.webp',
    dekantieren: 'absetzen.webp',
    filtrieren: 'filtertrichter.webp',
    scheiden: 'scheidetrichter.webp',
    eindampfen: 'saline.webp',
    destillieren: 'brennblase.webp',
  },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'labor', label: L('Gemisch trennen', 'Separate a mixture') },
        { value: 'uebersicht', label: L('Verfahren im Überblick', 'Methods at a glance') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'labor',
    },
    {
      key: 'gemisch',
      type: 'choice',
      label: L('Gemisch', 'Mixture'),
      options: MIXTURES.map((m) => ({ value: m.id, label: m.name })),
      default: 'sandsalz',
      visibleIf: (v) => v.mode === 'labor',
    },
    {
      key: 'verfahren',
      type: 'choice',
      label: L('Trennschritt', 'Step'),
      options: METHODS.map((m) => ({ value: m, label: METHOD_NAME[m] })),
      default: 'loesen',
      visibleIf: (v) => v.mode === 'labor',
    },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 12, placeholder: L('eine Zahl', 'a number'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  actions: [
    { id: 'run', label: L('Ausführen', 'Run'), primary: true, visibleIf: (v) => v.mode === 'labor' },
    { id: 'reset', label: L('Neu beginnen', 'Start again'), visibleIf: (v) => v.mode === 'labor' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'next', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'labor'
      ? L(
          'Wähle einen Trennschritt und tippe auf „Ausführen“. Er wirkt auf das erste Gefäß, in dem noch ein Gemisch ist. Ziel: Jeder Stoff liegt einzeln vor.',
          'Choose a step and tap “Run”. It acts on the first container that still holds a mixture. Goal: every substance on its own.',
        )
      : v.mode === 'uebersicht'
        ? L('Jedes Verfahren nutzt einen Unterschied in einer Stoffeigenschaft.', 'Each method uses a difference in one property.')
        : L('Wähle die Nummer der richtigen Antwort oder gib die Zahl ein.', 'Choose the number of the right answer or enter the number.'),
  readouts: [
    { key: 'steps', label: L('Schritte', 'Steps') },
    { key: 'best', label: L('Kürzester Weg', 'Shortest way') },
  ],
  presets: [
    { id: 'kies', label: L('Kies und Sand sieben', 'Sieve gravel and sand'), values: { mode: 'labor', gemisch: 'kiessand', verfahren: 'sieben' } },
    { id: 'fes', label: L('Eisen und Schwefel', 'Iron and sulfur'), values: { mode: 'labor', gemisch: 'eisenschwefel', verfahren: 'magnet' } },
    { id: 'filt', label: L('Sand aus Wasser filtrieren', 'Filter sand from water'), values: { mode: 'labor', gemisch: 'sandwasser', verfahren: 'filtrieren' } },
    { id: 'salt', label: L('Salz aus Salzwasser', 'Salt from salt water'), values: { mode: 'labor', gemisch: 'salzwasser', verfahren: 'eindampfen' } },
    { id: 'oil', label: L('Öl und Wasser', 'Oil and water'), values: { mode: 'labor', gemisch: 'oelwasser', verfahren: 'scheiden' } },
    { id: 'dest', label: L('Alkohol destillieren', 'Distil alcohol'), values: { mode: 'labor', gemisch: 'alkohol', verfahren: 'destillieren' } },
    { id: 'plan', label: L('Trennplan: Eisen, Sand, Salz', 'Plan: iron, sand, salt'), values: { mode: 'labor', gemisch: 'dreier', verfahren: 'magnet' } },
    { id: 'over', label: L('Überblick', 'Overview'), values: { mode: 'uebersicht' } },
    { id: 'quiz', label: L('Üben', 'Practice'), values: { mode: 'ueben', qn: 1, qa: '' } },
  ],
  strings: {
    de: {
      canvas: 'Trennverfahren',
      canvasLab: 'Laborversuch zum Trennen eines Gemischs, darunter die Gefäße mit den getrennten Teilen',
      canvasOver: 'Übersicht der Trennverfahren mit der genutzten Stoffeigenschaft',
      canvasQuiz: 'Übungsaufgabe zu Trennverfahren',
    },
    en: {
      canvas: 'Separation techniques',
      canvasLab: 'Lab experiment separating a mixture, below the containers with the separated parts',
      canvasOver: 'Overview of separation methods and the property each uses',
      canvasQuiz: 'Practice task on separation techniques',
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
    const cname = (id: CompId) => comp(id).name[lang()];
    const list = (ids: readonly CompId[]) => {
      const n = ids.map(cname);
      return n.length <= 1 ? (n[0] ?? '') : `${n.slice(0, -1).join(', ')}${tx(' und ', ' and ')}${n[n.length - 1]}`;
    };

    let lab: LabState = startState(mixtureById(p.gemisch));
    let run: Run | null = null;
    let best = shortestPlan(mixtureById(p.gemisch));

    function resetLab(): void {
      const mix = mixtureById(p.gemisch);
      lab = startState(mix);
      run = null;
      best = shortestPlan(mix);
    }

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

    function label(t: string, x: number, y: number, o: { color?: string; size?: number; weight?: number; align?: CanvasTextAlign; base?: CanvasTextBaseline } = {}): void {
      const g = surface.g;
      g.save();
      g.font = `${o.weight ?? 600} ${o.size ?? 11}px ${th().font}`;
      g.fillStyle = o.color ?? th().muted;
      g.textAlign = o.align ?? 'center';
      g.textBaseline = o.base ?? 'alphabetic';
      g.fillText(t, x, y);
      g.restore();
    }

    /** Beschriftung im Versuchsfoto: Schrift auf hellem bzw. dunklem Schild */
    function note(t: string, x: number, y: number, o: { color?: string; size?: number; weight?: number; align?: CanvasTextAlign } = {}): void {
      const g = surface.g;
      const size = o.size ?? 12.5;
      g.save();
      g.font = `${o.weight ?? 600} ${size}px ${th().font}`;
      const maxW = scene.w - 16;
      const tw = Math.min(maxW - size * 1.1, g.measureText(t).width);
      const w = tw + size * 1.1;
      let x0 = o.align === 'left' ? x - size * 0.55 : o.align === 'right' ? x + size * 0.55 - w : x - w / 2;
      x0 = Math.max(scene.x + 8, Math.min(scene.x + scene.w - 8 - w, x0));
      roundRect(g, x0, y - size * 1.18, w, size * 1.65, size * 0.8);
      g.fillStyle = withAlpha(th().dark ? '#0f1624' : '#ffffff', 0.92);
      g.fill();
      g.fillStyle = o.color ?? th().text;
      g.textAlign = 'left';
      g.textBaseline = 'alphabetic';
      g.fillText(t, x0 + size * 0.55, y, tw);
      g.restore();
    }
    /** Bildfläche des Versuchs (Grenzen für Schilder) */
    let scene: Rect = { x: 0, y: 0, w: 0, h: 0 };

    const ease = (u: number) => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u));
    const seg = (u: number, a: number, b: number) => ease((u - a) / (b - a));

    /** Pseudozufall für feste Körnerpositionen */
    function rnd(seed: number): () => number {
      let s = seed * 9301 + 49297;
      return () => {
        s = (s * 16807) % 2147483647;
        return s / 2147483647;
      };
    }

    /** Farbe der (wässrigen bzw. einzigen) flüssigen Phase */
    function liquidColor(ids: readonly CompId[]): string {
      const liq = ids.filter((x) => comp(x).liquid && comp(x).miscible);
      if (!liq.length) return withAlpha(comp('oel').color, 0.75);
      const base = liq.includes('ethanol') && liq.includes('wasser') ? mixColor(comp('wasser').color, comp('ethanol').color, 0.5) : comp(liq[0]!).color;
      return withAlpha(base, 0.5);
    }
    const oilColor = () => withAlpha(comp('oel').color, 0.8);

    /** Körner fester Stoffe als Haufen (unten bei y, zwischen x0 und x1) */
    function drawHeap(ids: readonly CompId[], x0: number, x1: number, y: number, h: number, seed: number, scale = 1, alphaOf?: (id: CompId) => number): void {
      const g = surface.g;
      const solids = ids.filter((x) => !comp(x).liquid);
      if (!solids.length || x1 <= x0) return;
      const w = x1 - x0;
      const r0 = Math.max(1.5, 2.1 * scale);
      const per = Math.max(10, Math.min(190, Math.round((w * h) / (solids.length * (1.75 * r0) ** 2))));
      const R = rnd(seed);
      const grains: { id: CompId; x: number; y: number; r: number; a: number; tone: number; turn: number }[] = [];
      for (let k = 0; k < per; k++)
        for (const id of solids) {
          const a = alphaOf ? alphaOf(id) : 1;
          const u = (R() + R() * 0.6 + 0.2) / 1.8;
          const v = R();
          const tone = R();
          const big = comp(id).coarse;
          if (big && k % 6) continue;
          const r = big ? r0 * (2.4 + tone * 1.4) : r0 * (0.8 + tone * 0.45);
          const prof = 1 - Math.pow(Math.abs(u - 0.5) * 2, 2) * 0.85;
          if (a <= 0.02) continue;
          grains.push({ id, x: x0 + r + u * (w - 2 * r), y: y - r - v * Math.max(0, h * prof - 2 * r), r, a, tone, turn: v * 3 });
        }
      // von hinten (oben) nach vorn (unten)
      grains.sort((p1, p2) => p1.y - p2.y);
      g.save();
      for (const q of grains) {
        const base = mixColor(comp(q.id).color, q.tone < 0.5 ? '#ffffff' : '#000000', 0.1 + Math.abs(q.tone - 0.5) * 0.3);
        g.globalAlpha = q.a;
        g.save();
        g.translate(q.x, q.y);
        // Schatten unten rechts, Korn, Glanzpunkt oben links
        g.rotate(q.turn);
        const shape = (r: number) => {
          g.beginPath();
          if (q.id === 'salz') g.rect(-r * 0.9, -r * 0.9, 1.8 * r, 1.8 * r);
          else g.ellipse(0, 0, r, r * (comp(q.id).coarse ? 0.72 : 0.88), 0, 0, Math.PI * 2);
        };
        g.fillStyle = mixColor(comp(q.id).color, '#000000', q.id === 'salz' ? 0.32 : 0.45);
        shape(q.r);
        g.fill();
        g.rotate(-q.turn);
        g.translate(-q.r * 0.12, -q.r * 0.16);
        g.rotate(q.turn);
        g.fillStyle = base;
        shape(q.r * 0.86);
        g.fill();
        if (q.r > 3) {
          g.rotate(-q.turn);
          g.fillStyle = 'rgba(255,255,255,0.28)';
          g.beginPath();
          g.ellipse(-q.r * 0.25, -q.r * 0.25, q.r * 0.38, q.r * 0.22, -0.4, 0, Math.PI * 2);
          g.fill();
        }
        g.restore();
      }
      g.restore();
    }

    /** Porzellanteller mit einem Haufen; y ist die Standfläche */
    function plateWith(ids: readonly CompId[], x: number, y: number, w: number, seed: number): void {
      const g = surface.g;
      const ry = w * 0.13;
      const cy = y - w * 0.07 - ry * 0.55;
      g.save();
      g.fillStyle = 'rgba(0,0,0,0.22)';
      g.beginPath();
      g.ellipse(x + w * 0.02, y - w * 0.015, w * 0.36, w * 0.045, 0, 0, Math.PI * 2);
      g.fill();
      // Unterseite
      const under = g.createLinearGradient(0, cy, 0, y);
      under.addColorStop(0, '#f3f1ec');
      under.addColorStop(1, '#a9a69f');
      g.fillStyle = under;
      g.beginPath();
      g.moveTo(x - w / 2, cy);
      g.bezierCurveTo(x - w * 0.46, cy + ry * 1.25, x - w * 0.28, y, x - w * 0.22, y);
      g.lineTo(x + w * 0.22, y);
      g.bezierCurveTo(x + w * 0.28, y, x + w * 0.46, cy + ry * 1.25, x + w / 2, cy);
      g.closePath();
      g.fill();
      // Rand und Innenfläche
      g.fillStyle = '#ffffff';
      g.strokeStyle = 'rgba(90,95,105,0.45)';
      g.lineWidth = 1;
      g.beginPath();
      g.ellipse(x, cy, w / 2, ry, 0, 0, Math.PI * 2);
      g.fill();
      g.stroke();
      const inner = g.createLinearGradient(x - w * 0.42, 0, x + w * 0.42, 0);
      inner.addColorStop(0, '#d3d1cb');
      inner.addColorStop(0.5, '#f1efea');
      inner.addColorStop(1, '#e2e0da');
      g.fillStyle = inner;
      g.beginPath();
      g.ellipse(x, cy + ry * 0.06, w * 0.43, ry * 0.8, 0, 0, Math.PI * 2);
      g.fill();
      g.restore();
      drawHeap(ids, x - w * 0.33, x + w * 0.33, cy + ry * 0.62, w * 0.2, seed, w / 150);
    }
    /** Höhe der Tellermitte über der Standfläche */
    const plateMid = (w: number) => w * 0.07 + w * 0.13 * 0.55;

    /** Abdampfschale aus Porzellan (Profil) */
    function drawDish(x: number, y: number, w: number): void {
      const g = surface.g;
      const h = w * 0.22;
      {
        g.save();
        const body = g.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
        body.addColorStop(0, '#c9c6bf');
        body.addColorStop(0.3, '#ffffff');
        body.addColorStop(1, '#bfbcb5');
        g.fillStyle = body;
        g.strokeStyle = 'rgba(70,75,85,0.5)';
        g.lineWidth = 1.2;
        g.beginPath();
        g.moveTo(x - w / 2, y - h);
        g.quadraticCurveTo(x - w * 0.42, y, x, y);
        g.quadraticCurveTo(x + w * 0.42, y, x + w / 2, y - h);
        g.closePath();
        g.fill();
        g.stroke();
        g.restore();
      }
    }

    /** Becherglas mit Inhalt (Flüssigkeit, Schichten, Bodensatz, Schwebeteilchen) */
    function beakerWith(ids: readonly CompId[], x: number, y: number, h: number, o: { level?: number; settle?: number; seed?: number; hideSolids?: boolean } = {}): void {
      const g = surface.g;
      const t = th();
      const liq = liquidsOf(ids);
      const und = undissolvedOf(ids);
      const w = h * 0.78;
      const full = h * 0.8;
      const level = o.level ?? (liq.length ? 0.7 : 0);
      if (immiscible(ids)) {
        // Zwei Schichten: wässrig unten, Öl oben
        drawBeaker(g, { x, y, h, theme: t, level, liquid: liquidColor(ids), marks: false });
        const top = y - level * full;
        const oilH = level * full * 0.4;
        g.save();
        g.fillStyle = oilColor();
        g.fillRect(x - w / 2 + 2, top, w - 4, oilH);
        g.strokeStyle = withAlpha(mixColor(comp('oel').color, '#000000', 0.3), 0.7);
        g.beginPath();
        g.moveTo(x - w / 2 + 2, top + oilH);
        g.lineTo(x + w / 2 - 2, top + oilH);
        g.stroke();
        g.restore();
      } else drawBeaker(g, { x, y, h, theme: t, level, liquid: liq.length ? liquidColor(ids) : undefined, marks: false });
      if (!o.hideSolids && und.length) {
        const settle = o.settle ?? 1;
        if (liq.length && settle < 1) {
          // Schwebeteilchen
          drawHeap(und, x - w / 2 + 4, x + w / 2 - 4, y - 3, Math.max(8, (level * full - 6) * (1 - settle)) + 8 * settle, o.seed ?? 3, h / 160);
        } else drawHeap(und, x - w / 2 + 4, x + w / 2 - 4, y - 3, Math.min(h * 0.22, 18 + h * 0.06), o.seed ?? 3, h / 160);
      }
    }

    /** Verlauf einer runden Metallstange */
    function metalAcross(x0: number, x1: number): CanvasGradient {
      const m = surface.g.createLinearGradient(x0, 0, x1, 0);
      m.addColorStop(0, '#6d7683');
      m.addColorStop(0.35, '#eef1f5');
      m.addColorStop(1, '#5c6470');
      return m;
    }

    function stand(x: number, base: number, top: number, S: number): void {
      const g = surface.g;
      g.save();
      const plate = g.createLinearGradient(0, base - 8 * S, 0, base);
      plate.addColorStop(0, '#59616c');
      plate.addColorStop(1, '#23282f');
      g.fillStyle = plate;
      roundRect(g, x - 40 * S, base - 8 * S, 80 * S, 8 * S, 3);
      g.fill();
      g.fillStyle = metalAcross(x - 3 * S, x + 3 * S);
      g.fillRect(x - 3 * S, top, 6 * S, base - 8 * S - top);
      g.restore();
    }

    function burner(x: number, floor: number, S: number, flameH: number, time: number): number {
      const g = surface.g;
      const bw = 64 * S;
      const bh = bw * (448 / 384);
      const r = drawSpiritBurner(g, { x: x - bw / 2, y: floor - bh, w: bw, h: bh, theme: th(), image: ctx.images.get('burner'), level: 0.6, flame: 0, time });
      drawFlame(g, { x: r.wick.x, y: r.wick.y, h: flameH, theme: th(), time, sooty: 0.15 });
      return r.wick.y;
    }

    /** Dreifuß mit Drahtnetz; gibt die Höhe der Auflage zurück */
    function tripod(x: number, floor: number, top: number, w: number): void {
      const g = surface.g;
      g.save();
      g.strokeStyle = '#4b525c';
      g.lineWidth = 3.4;
      g.beginPath();
      g.moveTo(x - w * 0.42, floor);
      g.lineTo(x - w * 0.34, top);
      g.moveTo(x + w * 0.42, floor);
      g.lineTo(x + w * 0.34, top);
      g.stroke();
      g.fillStyle = '#7b838f';
      g.fillRect(x - w / 2, top - 3.5, w, 4);
      g.restore();
    }

    function steam(x: number, y: number, n: number, time: number, S: number, rgb = '255,255,255'): void {
      const g = surface.g;
      g.save();
      for (let i = 0; i < n; i++) {
        const ph = (time * 0.6 + i / n) % 1;
        g.fillStyle = `rgba(${rgb},${(0.55 * (1 - ph)).toFixed(3)})`;
        g.beginPath();
        g.arc(x + Math.sin(ph * 6 + i) * 10 * S + (i - n / 2) * 8 * S, y - ph * 50 * S, (5 + ph * 8) * S, 0, Math.PI * 2);
        g.fill();
      }
      g.restore();
    }

    /* -------------------------------------------------------------- */
    /* Szenen                                                          */
    /* -------------------------------------------------------------- */

    function drawScene(r: Rect): void {
      const g = surface.g;
      const t = th();
      const box: Rect = { x: r.x + 8, y: r.y + 8, w: r.w - 16, h: r.h - 12 };
      scene = box;
      const S = Math.min(box.w / 450, box.h / 290);
      const floor = box.y + box.h - Math.max(30, box.h * 0.1);
      g.save();
      roundRect(g, box.x, box.y, box.w, box.h, 12);
      g.clip();
      drawLabBench(g, { ...box, top: floor - box.h * 0.08, theme: t, image: ctx.images.get('bench') as (CanvasImageSource & { width: number; height: number }) | null });
      drawStage(box, floor, S);
      g.restore();
      g.save();
      roundRect(g, box.x + 0.5, box.y + 0.5, box.w - 1, box.h - 1, 12);
      g.strokeStyle = withAlpha(t.muted, 0.3);
      g.lineWidth = 1;
      g.stroke();
      g.restore();
    }

    /** Kärtchen mit dem gewählten Verfahren (Foto, Name, genutzte Eigenschaft) */
    function drawChosen(b: Rect, m: MethodId): void {
      const g = surface.g;
      const t = th();
      drawCard(g, b, t, t.series[0]!);
      const photo = ctx.images.get(m) as (CanvasImageSource & { width: number; height: number }) | null;
      const textH = 40;
      if (photo && photo.width > 0) {
        const pr = { x: b.x + 10, y: b.y + 10, w: b.w - 20, h: b.h - textH - 18 };
        g.save();
        roundRect(g, pr.x, pr.y, pr.w, pr.h, 8);
        g.clip();
        drawImageFit(g, photo, pr, m === 'eindampfen' ? 'cover' : 'contain');
        g.restore();
      }
      g.save();
      g.textAlign = 'center';
      g.textBaseline = 'alphabetic';
      g.fillStyle = t.series[0]!;
      g.font = `800 14px ${t.font}`;
      g.fillText(METHOD_NAME[m][lang()], b.x + b.w / 2, b.y + b.h - 27, b.w - 14);
      g.fillStyle = t.muted;
      g.font = `600 12px ${t.font}`;
      const uses = `${tx('nutzt', 'uses')}: ${METHOD_PROPERTY[m][lang()]}`;
      g.fillText(g.measureText(uses).width > b.w - 14 ? uses.replace(/ \(.*\)$/, '') : uses, b.x + b.w / 2, b.y + b.h - 10, b.w - 14);
      g.restore();
    }

    function drawStage(r: Rect, floor: number, S: number): void {
      const t = th();
      const time = performance.now() / 1000;
      if (!run || !run.result.ok) {
        const first = run && run.before.length ? run.before : (lab.portions.find((x) => !isPure(x)) ?? lab.portions[0]);
        const done = solved(lab);
        note(done ? tx('Alles getrennt!', 'All separated!') : run ? METHOD_NAME[run.method][lang()] : mixtureById(p.gemisch).name[lang()], r.x + 16, r.y + 24, { align: 'left', weight: 800, size: 14 });
        if (run) note(tx('✗ So klappt es nicht – nichts wird getrennt.', '✗ That does not work – nothing is separated.'), r.x + 16, r.y + 50, { align: 'left', color: t.series[3]!, weight: 700 });
        if (!first) return;
        const side = !done;
        const cx = side ? r.x + r.w * 0.33 : r.x + r.w / 2;
        if (liquidsOf(first).length) beakerWith(first, cx, floor, Math.min(175 * S, floor - r.y - (run ? 66 : 40)), { settle: 0.3 });
        else plateWith(first, cx, floor, Math.min(r.w * 0.52, 260 * S), 5);
        if (side) {
          const cw = Math.min(r.w * 0.34, 190);
          const ch = Math.min(floor - r.y - (run ? 62 : 24), cw * 1.12);
          drawChosen({ x: r.x + r.w - cw - 14, y: floor - ch + 1, w: cw, h: ch }, p.verfahren as MethodId);
        }
        note(`${list(first)} · ${MIX_KIND_NAME[mixKind(first)][lang()]}`, r.x + r.w / 2, r.y + r.h - 9);
        return;
      }
      const u = Math.min(1, run.t / RUN_T);
      const res = run.result;
      const area: Rect = { x: r.x, y: r.y + 30, w: r.w, h: floor - r.y - 30 };
      switch (run.method) {
        case 'sieben':
          sceneSieve(area, floor, S, u, res);
          break;
        case 'magnet':
          sceneMagnet(area, floor, S, u, res);
          break;
        case 'loesen':
          sceneDissolve(area, floor, S, u);
          break;
        case 'dekantieren':
          sceneDecant(area, floor, S, u, res);
          break;
        case 'filtrieren':
          sceneFilter(area, floor, S, u, res);
          break;
        case 'scheiden':
          sceneFunnel(area, floor, S, u, res);
          break;
        case 'eindampfen':
          sceneEvaporate(area, floor, S, u, res, time);
          break;
        case 'destillieren':
          sceneDistil(area, floor, S, u, res, time);
          break;
      }
      note(`${METHOD_NAME[run.method][lang()]}: ${list(run.before)}`, r.x + 16, r.y + 24, { align: 'left', weight: 800, size: r.w < 420 ? 13 : 14 });
      if (u >= 1)
        note(res.rough ? tx('✓ getrennt, aber nicht ganz sauber', '✓ separated, but not perfectly') : tx('✓ getrennt', '✓ separated'), r.x + r.w - 16, r.y + r.h - 9, { align: 'right', color: t.series[2]!, weight: 800, size: 13.5 });
    }

    function sceneSieve(a: Rect, floor: number, S: number, u: number, res: StepResult): void {
      const g = surface.g;
      const t = th();
      const cx = a.x + a.w / 2;
      const before = run!.before;
      if (liquidsOf(before).length) {
        beakerWith(before, cx, floor, 150 * S);
        return;
      }
      const sw = 176 * S;
      const sy = a.y + a.h * 0.36;
      const bh = 132 * S;
      const fine = res.ok ? res.parts[1]! : before;
      const coarse = res.ok ? res.parts[0]! : [];
      // Becherglas unten
      drawBeaker(g, { x: cx, y: floor, h: bh, theme: t, level: 0, marks: false });
      const fall = seg(u, 0.1, 0.85);
      // gefallene feine Körner im Becherglas
      g.save();
      g.globalAlpha = fall;
      drawHeap(fine, cx - bh * 0.36, cx + bh * 0.36, floor - 3, 16 * S * fall + 2, 7, S);
      g.restore();
      // Körner im Flug
      const R = rnd(11);
      g.save();
      for (let i = 0; i < 26; i++) {
        const id = fine[i % fine.length]!;
        const d = (i / 26) * 0.6;
        const k = Math.max(0, Math.min(1, (u - 0.1 - d) / 0.25));
        if (k <= 0 || k >= 1) continue;
        const x = cx + (R() - 0.5) * bh * 0.62;
        const y = sy + 6 + k * (floor - 20 - sy);
        g.fillStyle = comp(id).color;
        g.beginPath();
        g.arc(x, y, 2.2 * S + 0.6, 0, Math.PI * 2);
        g.fill();
      }
      g.restore();
      // Laborsieb: Metallring mit Drahtgewebe; der Inhalt liegt hinter dem vorderen Rand
      const ry = 13 * S;
      const rim = 26 * S;
      g.save();
      g.fillStyle = '#8a929d';
      g.beginPath();
      g.ellipse(cx, sy - rim, sw / 2, ry, 0, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = '#4e5661';
      g.beginPath();
      g.ellipse(cx, sy - rim + 2 * S, sw / 2 - 4 * S, ry * 0.8, 0, 0, Math.PI * 2);
      g.fill();
      g.restore();
      drawHeap(coarse, cx - sw * 0.36, cx + sw * 0.36, sy - rim + 9 * S, 34 * S, 13, S * 1.15);
      if (u < 0.3) drawHeap(fine, cx - sw * 0.36, cx + sw * 0.36, sy - rim + 9 * S, 24 * S * (1 - u / 0.3), 17, S);
      g.save();
      const ring = g.createLinearGradient(cx - sw / 2, 0, cx + sw / 2, 0);
      ring.addColorStop(0, '#6b7480');
      ring.addColorStop(0.25, '#f2f4f7');
      ring.addColorStop(0.55, '#aab2bd');
      ring.addColorStop(0.8, '#e2e6eb');
      ring.addColorStop(1, '#666f7b');
      g.fillStyle = ring;
      g.beginPath();
      g.moveTo(cx - sw / 2, sy - rim);
      g.ellipse(cx, sy - rim, sw / 2, ry, 0, Math.PI, 0, true);
      g.lineTo(cx + sw / 2, sy);
      g.ellipse(cx, sy, sw / 2, ry, 0, 0, Math.PI);
      g.closePath();
      g.fill();
      // Drahtgewebe unten
      g.strokeStyle = 'rgba(40,46,56,0.55)';
      g.lineWidth = 0.9;
      for (let k = -11; k <= 11; k++) {
        const x = cx + (k * sw) / 24;
        const dy = ry * Math.sqrt(Math.max(0, 1 - ((k / 12) * (k / 12))));
        g.beginPath();
        g.moveTo(x, sy + dy - 5 * S);
        g.lineTo(x, sy + dy);
        g.stroke();
      }
      g.restore();
      note(tx('Sieb', 'sieve'), cx + sw / 2 + 14, sy - rim / 2 + 4, { align: 'left' });
    }

    function sceneMagnet(a: Rect, floor: number, S: number, u: number, res: StepResult): void {
      const g = surface.g;
      const t = th();
      const cx = a.x + a.w / 2;
      const before = run!.before;
      const dw = 250 * S;
      const bed = floor - plateMid(dw);
      const mag = res.ok ? res.parts[0]! : [];
      const rest = res.ok ? res.parts[1]! : before;
      if (liquidsOf(before).length) beakerWith(rest, cx, floor, 140 * S);
      else plateWith(rest, cx, floor, dw, 5);
      // Magnet fährt über die Schale und hebt dann ab
      const pass = seg(u, 0.05, 0.6);
      const lift = seg(u, 0.65, 0.9);
      const mw = 170 * S;
      const mh = mw * (233 / 1600);
      const mx = cx + dw * 0.55 - pass * dw * 1.1;
      const my = bed - 44 * S - lift * 62 * S;
      // angezogenes Eisen unter dem Magneten
      if (mag.length) {
        const k = Math.min(1, pass * 1.4);
        drawHeap(mag, mx - mw * 0.35 * k, mx + mw * 0.35 * k + 1, my + mh / 2 + 9 * S * k, 9 * S * k + 1, 19, S);
        if (pass < 1 && mx - mw * 0.2 > cx - dw * 0.12) drawHeap(mag, cx - dw * 0.3, Math.max(cx - dw * 0.28, Math.min(cx + dw * 0.3, mx - mw * 0.2)), bed + 8 * S, 30 * S * (1 - pass * 0.6), 23, S);
      }
      const img = ctx.images.get('magnet') as (CanvasImageSource & { width: number; height: number }) | null;
      if (img && img.width > 0) g.drawImage(img, mx - mw / 2, my - mh / 2, mw, mh);
      else {
        g.save();
        g.fillStyle = '#0d7a1e';
        roundRect(g, mx - mw / 2, my - mh / 2, mw / 2, mh, 3);
        g.fill();
        g.fillStyle = '#c4161c';
        roundRect(g, mx, my - mh / 2, mw / 2, mh, 3);
        g.fill();
        g.restore();
      }
    }

    function sceneDissolve(a: Rect, floor: number, S: number, u: number): void {
      const g = surface.g;
      const t = th();
      const cx = a.x + a.w * 0.5;
      const before = run!.before;
      const h = 180 * S;
      const fill = seg(u, 0.05, 0.4);
      const dis = seg(u, 0.4, 0.9);
      const w = h * 0.78;
      drawBeaker(g, { x: cx, y: floor, h, theme: t, level: 0.65 * fill, liquid: liquidColor(['wasser']), marks: false });
      drawHeap(before, cx - w / 2 + 4, cx + w / 2 - 4, floor - 3, 26 * S, 29, S, (id) => (comp(id).soluble ? 1 - dis : 1));
      // Wasserstrahl aus der Spritzflasche
      if (fill > 0 && fill < 1) {
        g.save();
        g.strokeStyle = withAlpha(comp('wasser').color, 0.8);
        g.lineWidth = 3;
        g.beginPath();
        g.moveTo(cx - w * 0.9, floor - h * 1.15);
        g.quadraticCurveTo(cx - w * 0.2, floor - h * 1.2, cx - w * 0.1, floor - h * 0.65 * fill * 0.8 - 6);
        g.stroke();
        g.restore();
      }
      note(tx('Wasser', 'water'), cx - w * 0.9, floor - h * 1.15 - 6, { align: 'left' });
    }

    /** gekipptes Becherglas: Flüssigkeit bleibt waagrecht (Clip) */
    function sceneDecant(a: Rect, floor: number, S: number, u: number, res: StepResult): void {
      const g = surface.g;
      const t = th();
      const before = run!.before;
      const h = 165 * S;
      const w = h * 0.78;
      const x1 = a.x + a.w * 0.5 - h * 0.6;
      const x2 = x1 + h * 1.05;
      const hB = h * 0.72;
      const settle = seg(u, 0, 0.35);
      const tilt = seg(u, 0.4, 0.6) * 0.38;
      const pour = seg(u, 0.55, 0.95);
      if (!res.ok) {
        beakerWith(before, x1, floor, h, { settle: 0.2 });
        return;
      }
      const stay = res.parts[0]!;
      const goes = res.parts[1]!;
      const oilCase = !undissolvedOf(before).length;
      // Zielglas
      const target = oilCase ? stay : goes;
      drawBeaker(g, { x: x2, y: floor, h: hB, theme: t, level: 0.6 * pour, liquid: oilCase ? oilColor() : liquidColor(goes), marks: false });
      // Quellglas gekippt um die rechte untere Ecke
      const px = x1 + w / 2;
      const py = floor;
      g.save();
      g.translate(px, py);
      g.rotate(tilt);
      g.translate(-px, -py);
      const lv = 0.7 * (1 - pour * 0.85);
      if (oilCase) beakerWith(before, x1, floor, h, { level: 0.7 });
      else {
        drawBeaker(g, { x: x1, y: floor, h, theme: t, level: lv, liquid: liquidColor(goes), marks: false });
        drawHeap(stay, x1 - w / 2 + 4, x1 + w / 2 - 4, floor - 3, Math.max(14 * S, (0.7 * h * 0.8 - 6) * (1 - settle)), 31, h / 160);
      }
      g.restore();
      // Strahl
      if (pour > 0 && pour < 1) {
        g.save();
        g.strokeStyle = oilCase ? oilColor() : liquidColor(goes);
        g.lineWidth = 4;
        g.beginPath();
        // Ausguss: rechte obere Ecke des gekippten Glases
        const sx = px + h * Math.sin(tilt);
        const sy = py - h * Math.cos(tilt);
        g.moveTo(sx, sy);
        g.quadraticCurveTo(sx + 8 * S, sy, sx + 10 * S, floor - hB * 0.8 * 0.6 * pour - 4);
        g.stroke();
        g.restore();
      }
      void target;
    }

    function sceneFilter(a: Rect, floor: number, S: number, u: number, res: StepResult): void {
      const g = surface.g;
      const t = th();
      const before = run!.before;
      const cx = a.x + a.w * 0.5;
      const fh = 120 * S;
      // Erlenmeyerkolben (Vorlage)
      const residue = res.ok ? res.parts[0]! : [];
      const filtrate = res.ok ? res.parts[1]! : before;
      const pour = seg(u, 0.05, 0.85);
      const fLiq = liquidsOf(filtrate).length ? filtrate : before;
      drawErlenmeyer(g, { x: cx, y: floor, h: fh, theme: t, level: 0.75 * pour, liquid: immiscible(fLiq) ? mixColor(comp('oel').color, comp('wasser').color, 0.5) : liquidColor(fLiq), marks: false });
      // Trichter mit Filterpapier
      const top = floor - fh - 90 * S;
      const tw = 120 * S;
      const stemTop = top + 70 * S;
      const stemBot = floor - fh * 0.55;
      const prof: ProfilePoint[] = [
        [4 * S, 0],
        [4 * S, stemBot - stemTop],
        [tw / 2, stemBot - top],
      ];
      drawVessel(g, prof, { x: cx, y: stemBot, theme: t, rim: false, shadow: false });
      // Filterpapier (Kegel)
      g.save();
      g.fillStyle = withAlpha(t.dark ? '#e8e4da' : '#ffffff', 0.85);
      g.strokeStyle = withAlpha(t.text, 0.3);
      g.beginPath();
      g.moveTo(cx - tw * 0.44, top + 6 * S);
      g.lineTo(cx, stemTop - 2);
      g.lineTo(cx + tw * 0.44, top + 6 * S);
      g.closePath();
      g.fill();
      g.stroke();
      // Flüssigkeit im Trichter (sinkt)
      const fillTop = top + 14 * S + (stemTop - top - 20 * S) * pour;
      if (pour < 0.98) {
        const k = (stemTop - fillTop) / (stemTop - top);
        g.fillStyle = liquidColor(before);
        g.beginPath();
        g.moveTo(cx - tw * 0.42 * k, fillTop);
        g.lineTo(cx, stemTop - 4);
        g.lineTo(cx + tw * 0.42 * k, fillTop);
        g.closePath();
        g.fill();
      }
      g.restore();
      // Rückstand in der Spitze des Filters
      if (residue.length) {
        const rh = 18 * S * Math.max(0.4, pour);
        g.save();
        g.beginPath();
        g.moveTo(cx - tw * 0.44, top + 6 * S);
        g.lineTo(cx, stemTop - 2);
        g.lineTo(cx + tw * 0.44, top + 6 * S);
        g.closePath();
        g.clip();
        drawHeap(residue, cx - 22 * S, cx + 22 * S, stemTop - 2, rh, 37, S);
        g.restore();
      }
      // Tropfen
      if (pour > 0 && pour < 1) {
        const ph = (run!.t * 2.2) % 1;
        g.save();
        g.fillStyle = liquidColor(fLiq);
        g.beginPath();
        g.arc(cx, stemBot + ph * (floor - fh * 0.75 * 0.55 * pour - stemBot) * 0.9, 2.6 * S + 0.6, 0, Math.PI * 2);
        g.fill();
        g.restore();
      }
      stand(cx - tw * 0.85, floor, top - 10 * S, S);
      g.save();
      g.strokeStyle = '#59616c';
      g.lineWidth = 3 * S;
      g.beginPath();
      g.moveTo(cx - tw * 0.85, top + 40 * S);
      g.lineTo(cx - 14 * S, top + 40 * S);
      g.stroke();
      g.restore();
      if (res.ok) {
        note(tx('Rückstand', 'residue'), cx + tw * 0.5, top + 30 * S, { align: 'left' });
        note(tx('Filtrat', 'filtrate'), cx + fh * 0.45, floor - 12 * S, { align: 'left' });
      }
    }

    function sceneFunnel(a: Rect, floor: number, S: number, u: number, res: StepResult): void {
      const g = surface.g;
      const t = th();
      const before = run!.before;
      const cx = a.x + a.w * 0.5;
      if (!res.ok) {
        beakerWith(before, cx, floor, 140 * S, { settle: 0.3 });
        return;
      }
      const heavy = res.parts[0]!;
      const bh = 80 * S;
      const drain = seg(u, 0.15, 0.85);
      drawBeaker(g, { x: cx, y: floor, h: bh, theme: t, level: 0.6 * drain, liquid: liquidColor(heavy), marks: false });
      // Scheidetrichter (Birnenform)
      const H = Math.min(130 * S, floor - bh - 30 * S - a.y - 8);
      const bottom = floor - bh - 26 * S;
      const prof: ProfilePoint[] = roundProfile(
        [
          [4 * S, 0],
          [4 * S, 26 * S],
          [10 * S, 34 * S],
          [44 * S, H * 0.7],
          [36 * S, H * 0.9],
          [10 * S, H],
        ],
        6,
      );
      const total = H * 0.78 - 34 * S;
      const heavyH = total * 0.55 * (1 - drain);
      const oilH = total * 0.45;
      // Füllung zeichnen: unten wässrig, darüber Öl
      drawVessel(g, prof, { x: cx, y: bottom, theme: t, fillHeight: 34 * S + heavyH + oilH, liquid: oilColor(), rim: false });
      g.save();
      g.beginPath();
      g.rect(cx - 50 * S, bottom - 34 * S - heavyH, 100 * S, heavyH + 34 * S);
      g.clip();
      drawVessel(g, prof, { x: cx, y: bottom, theme: t, fillHeight: 34 * S + heavyH, liquid: liquidColor(heavy), rim: false, shadow: false });
      g.restore();
      // Hahn
      g.save();
      g.fillStyle = '#59616c';
      g.fillRect(cx - 12 * S, bottom - 14 * S, 24 * S, 6 * S);
      g.restore();
      if (drain > 0 && drain < 1) {
        g.save();
        g.strokeStyle = liquidColor(heavy);
        g.lineWidth = 3;
        g.beginPath();
        g.moveTo(cx, bottom);
        g.lineTo(cx, floor - bh * 0.48 * drain - 4);
        g.stroke();
        g.restore();
      }
      stand(cx - 90 * S, floor, bottom - H, S);
      g.save();
      g.strokeStyle = '#59616c';
      g.lineWidth = 3 * S;
      g.beginPath();
      g.moveTo(cx - 90 * S, bottom - H * 0.75);
      g.lineTo(cx - 40 * S, bottom - H * 0.75);
      g.stroke();
      g.restore();
      note(cname('oel'), cx + 50 * S, bottom - 34 * S - heavyH - oilH / 2, { align: 'left' });
      if (heavyH > 6) note(list(heavy), cx + 50 * S, bottom - 34 * S - heavyH / 2 + 4, { align: 'left' });
    }

    function sceneEvaporate(a: Rect, floor: number, S: number, u: number, res: StepResult, time: number): void {
      const g = surface.g;
      const before = run!.before;
      const cx = a.x + a.w * 0.5;
      if (!res.ok) {
        beakerWith(before, cx, floor, 140 * S);
        return;
      }
      const left = res.parts[0] ?? [];
      const dw = 170 * S;
      const top = floor - 110 * S;
      burner(cx, floor, S, 34 * S, time);
      tripod(cx, floor, top, dw * 0.9);
      const evap = seg(u, 0.1, 0.9);
      // Flüssigkeit in der Schale
      const dh = dw * 0.22;
      const lv = (1 - evap) * dh * 0.8;
      drawDish(cx, top - 3, dw);
      if (lv > 0.5) {
        const g2 = surface.g;
        g2.save();
        g2.fillStyle = liquidColor(before);
        g2.beginPath();
        const hw = (dw / 2) * Math.sqrt(lv / dh) * 0.95;
        g2.ellipse(cx, top - 3 - lv * 0.5, hw, lv * 0.5 + 1, 0, 0, Math.PI * 2);
        g2.fill();
        g2.restore();
      }
      if (left.length) {
        g.save();
        g.globalAlpha = seg(u, 0.5, 1);
        drawHeap(left, cx - dw * 0.22, cx + dw * 0.22, top - 4, 8 * S, 41, S);
        g.restore();
      }
      if (u < 0.95) steam(cx, top - dh - 6, 5, time, S);
      if (res.lost.length) note(`${list(res.lost)} ${tx('verdampft', 'evaporates')}`, cx + dw * 0.55, top - dh - 20 * S, { align: 'left' });
    }

    function sceneDistil(a: Rect, floor: number, S: number, u: number, res: StepResult, time: number): void {
      const g = surface.g;
      const t = th();
      const before = run!.before;
      if (!res.ok) {
        beakerWith(before, a.x + a.w * 0.5, floor, 140 * S);
        return;
      }
      const low = res.parts[0]![0]!;
      const rest = res.parts[1]!;
      const fx = a.x + a.w * 0.25;
      const R = 36 * S;
      const top = floor - 80 * S;
      burner(fx, floor, S, 30 * S, time);
      tripod(fx, floor, top, 90 * S);
      // Rundkolben: Kugel + Hals
      const prof: ProfilePoint[] = [];
      for (let k = 0; k <= 10; k++) {
        const ang = -Math.PI / 2 + (k / 10) * (Math.PI - 0.45);
        prof.push([Math.max(0.5, Math.cos(ang) * R), R + Math.sin(ang) * R]);
      }
      prof.push([8 * S, 2 * R + 6 * S], [8 * S, 2 * R + 30 * S]);
      const flaskBottom = top - 3;
      const boil = seg(u, 0.1, 0.3);
      const dist = seg(u, 0.3, 0.95);
      const liqH = R * (1.05 - dist * 0.45);
      const keepLiquid = liquidsOf(rest).length > 0;
      drawVessel(g, prof, { x: fx, y: flaskBottom, theme: t, fillHeight: keepLiquid ? liqH : liqH * (1 - dist) + (dist > 0.98 ? 0 : 1), liquid: liquidColor(before), rim: false });
      if (dissolvedOf(before).length && dist > 0.6) drawHeap(dissolvedOf(before), fx - R * 0.5, fx + R * 0.5, flaskBottom - 3, 8 * S * seg(u, 0.6, 1), 43, S);
      // Siedesteinchen-Blasen
      if (boil > 0 && u < 0.97) {
        g.save();
        g.strokeStyle = withAlpha(t.text, 0.45);
        for (let i = 0; i < 6; i++) {
          const ph = (time * 1.6 + i * 0.29) % 1;
          g.beginPath();
          g.arc(fx + Math.sin(i * 2.3) * R * 0.5, flaskBottom - 4 - ph * liqH * 0.9, 1.6 + (i % 2), 0, Math.PI * 2);
          g.stroke();
        }
        g.restore();
      }
      // Destillieraufsatz und Kühler
      const neckTop = flaskBottom - 2 * R - 30 * S;
      const headY = neckTop - 10 * S;
      const cx0 = fx + 10 * S;
      const cx1 = a.x + a.w * 0.72;
      const cy1 = floor - 100 * S;
      g.save();
      g.strokeStyle = withAlpha(t.text, 0.5);
      g.lineWidth = 1.6;
      g.fillStyle = withAlpha(mixColor(t.bg, '#8fc6ff', 0.2), 0.8);
      g.beginPath();
      g.moveTo(fx - 8 * S, neckTop);
      g.lineTo(fx - 8 * S, headY - 20 * S);
      g.lineTo(fx + 8 * S, headY - 20 * S);
      g.lineTo(fx + 8 * S, neckTop);
      g.stroke();
      // Kühlermantel
      const ang = Math.atan2(cy1 - headY, cx1 - cx0);
      const len = Math.hypot(cx1 - cx0, cy1 - headY);
      g.translate(cx0, headY);
      g.rotate(ang);
      g.fillStyle = withAlpha('#7db8ea', 0.22);
      roundRect(g, 30 * S, -11 * S, len - 50 * S, 22 * S, 6 * S);
      g.fill();
      g.stroke();
      g.beginPath();
      g.moveTo(0, -3 * S);
      g.lineTo(len + 6 * S, -3 * S);
      g.moveTo(0, 3 * S);
      g.lineTo(len + 6 * S, 3 * S);
      g.stroke();
      // Dampf bzw. Kondensat im Innenrohr
      if (dist > 0 && u < 0.97) {
        const ph = (time * 0.8) % 1;
        g.fillStyle = withAlpha(comp(low).color, 0.9);
        for (let k = 0; k < 4; k++) {
          const s = ((ph + k / 4) % 1) * len;
          g.beginPath();
          g.arc(s, 0, 2 * S + 0.5, 0, Math.PI * 2);
          g.fill();
        }
      }
      g.restore();
      // Kühlwasser-Anschlüsse
      note(tx('Kühler', 'condenser'), (cx0 + cx1) / 2 + 20 * S, (headY + cy1) / 2 + 30 * S);
      // Tropfen in die Vorlage
      if (dist > 0 && u < 0.97) {
        const ph = (time * 1.8) % 1;
        g.save();
        g.fillStyle = withAlpha(comp(low).color, 0.95);
        g.beginPath();
        g.arc(cx1 + 4 * S, cy1 + 6 * S + ph * 24 * S, 2.2 * S + 0.5, 0, Math.PI * 2);
        g.fill();
        g.restore();
      }
      // Vorlage
      const rx = cx1 + 4 * S;
      drawErlenmeyer(g, { x: rx, y: floor, h: 80 * S, theme: t, level: 0.6 * dist, liquid: liquidColor([low]), marks: false });
      // Thermometer im Aufsatz
      const T = u < 0.1 ? 20 : 20 + (comp(low).bp! - 20) * Math.min(1, (u - 0.1) / 0.2);
      const thTop = Math.max(a.y + 4, headY - 60 * S);
      drawThermometer(g, { x: fx, top: thTop, bottom: headY + 2 * S, theme: t, lang: lang(), value: T, min: 0, max: 120, labelStep: 50, step: 10, scale: false });
      note(`${Math.round(T)} °C`, fx - 12 * S, thTop + 12, { align: 'right', color: t.text, weight: 700, size: 12 });
      note(tx('Destillat', 'distillate'), rx, floor + 17);
    }

    /* -------------------------------------------------------------- */
    /* Gefäße (Ergebnis)                                              */
    /* -------------------------------------------------------------- */

    function drawShelf(r: Rect): void {
      const g = surface.g;
      const t = th();
      const box = { x: r.x + 8, y: r.y + 6, w: r.w - 16, h: r.h - 12 };
      drawCard(g, box, t, t.series[0]!);
      const n = lab.portions.length + (lab.lost.length ? 1 : 0);
      const cw = Math.min(190, (box.w - 20) / Math.max(1, n));
      const vh = Math.min(box.h - 50, cw * 0.62);
      let x = box.x + box.w / 2 - (cw * (n - 1)) / 2;
      const y = box.y + 12 + vh;
      lab.portions.forEach((por, i) => {
        if (liquidsOf(por).length) beakerWith(por, x, y, vh, { level: 0.55 });
        else plateWith(por, x, y, Math.min(cw * 0.86, vh * 1.7), 50 + i);
        const pure = isPure(por);
        g.save();
        g.font = `${pure ? 700 : 600} 12.5px ${t.font}`;
        g.fillStyle = pure ? t.series[2]! : t.text;
        g.textAlign = 'center';
        g.textBaseline = 'top';
        wrapText((pure ? '✓ ' : '') + list(por), x, y + 6, cw - 8, 14);
        g.restore();
        x += cw;
      });
      if (lab.lost.length) {
        steam(x, y - vh * 0.1, 6, 0.4, vh / 70, '125,150,180');
        g.save();
        g.font = `600 12.5px ${t.font}`;
        g.fillStyle = t.muted;
        g.textAlign = 'center';
        g.textBaseline = 'top';
        wrapText(`${tx('verdampft', 'evaporated')}: ${list([...new Set(lab.lost)])}`, x, y + 6, cw - 8, 14);
        g.restore();
      }
    }

    /** Eigenschaften, an denen man das passende Verfahren erkennt */
    function traits(id: CompId): string {
      const c = comp(id);
      const out: string[] = [];
      if (c.magnetic) out.push(tx('magnetisch', 'magnetic'));
      if (c.coarse) out.push(tx('grobe Körner', 'coarse grains'));
      else if (!c.liquid) out.push(c.soluble ? tx('löst sich in Wasser', 'dissolves in water') : tx('unlöslich in Wasser', 'insoluble in water'));
      if (c.liquid && !c.miscible) out.push(tx('mischt sich nicht mit Wasser', 'does not mix with water'));
      if (c.bp !== null) out.push(tx(`siedet bei ${c.bp} °C`, `boils at ${c.bp} °C`));
      return out.join(', ');
    }

    function drawLog(r: Rect): void {
      const g = surface.g;
      const t = th();
      const box = { x: r.x + 8, y: r.y + 8, w: r.w - 16, h: r.h - 16 };
      drawCard(g, box, t, t.series[2]!);
      g.save();
      g.textAlign = 'left';
      g.textBaseline = 'top';
      const x = box.x + 14;
      const maxW = box.w - 28;
      let y = box.y + 12;
      const bottom = box.y + box.h - 8;
      const line = (s: string, color: string, weight: number, size: number) => {
        if (y + size > bottom) return;
        g.font = `${weight} ${size}px ${t.font}`;
        g.fillStyle = color;
        y = wrapText(s, x, y, maxW, size * 1.35);
      };
      const done = solved(lab);
      const okSteps = lab.steps.filter((s) => s.ok).length;
      line(done ? tx('Geschafft!', 'Done!') : tx('Ziel: jeden Stoff einzeln', 'Goal: every substance on its own'), done ? t.series[2]! : t.series[2]!, 800, 16);
      y += 4;
      if (run) {
        line(run.result.note[lang()], run.result.ok ? t.text : t.series[3]!, 600, 13);
        if (run.result.ok) line(`${tx('Genutzt', 'Uses')}: ${METHOD_PROPERTY[run.method][lang()]}`, t.muted, 500, 12.5);
        y += 8;
      }
      if (lab.steps.length) {
        line(tx('Bisher:', 'So far:'), t.muted, 700, 12.5);
        lab.steps.forEach((s, i) => line(`${i + 1}. ${METHOD_NAME[s.method][lang()]}${s.ok ? '' : tx(' (klappt nicht)', ' (does not work)')}`, s.ok ? t.text : t.muted, 500, 12.5));
        y += 4;
      }
      if (done && best) {
        y += 4;
        line(
          okSteps <= best.length
            ? tx(`Kürzester Weg: ${best.length} Schritt${best.length === 1 ? '' : 'e'} – gefunden!`, `Shortest way: ${best.length} step${best.length === 1 ? '' : 's'} – found!`)
            : tx(`Es geht auch in ${best.length} Schritt${best.length === 1 ? '' : 'en'}: ${best.map((m) => METHOD_NAME[m].de).join(' → ')}`, `It also works in ${best.length} step${best.length === 1 ? '' : 's'}: ${best.map((m) => METHOD_NAME[m].en).join(' → ')}`),
          t.text,
          600,
          12.5,
        );
        y += 4;
      }
      // Stoffe des Gemischs mit ihren Eigenschaften
      const parts = mixtureById(p.gemisch).start;
      const rowH = Math.min(58, (box.y + box.h - y - 36) / parts.length);
      const need = 28 + parts.length * rowH;
      if (rowH >= 40 && y + 6 + need <= box.y + box.h) {
        y += 6;
        line(tx('Eigenschaften der Stoffe', 'Properties of the substances'), t.text, 700, 13);
        y += 3;
        for (const id of parts) {
          const mid = y + (rowH - 6) / 2;
          roundRect(g, x, y, maxW, rowH - 6, 8);
          g.fillStyle = withAlpha(t.muted, 0.09);
          g.fill();
          const c = comp(id);
          if (c.liquid) {
            g.fillStyle = id === 'oel' ? oilColor() : withAlpha(c.color, 0.9);
            g.beginPath();
            g.moveTo(x + 19, mid - 14);
            g.bezierCurveTo(x + 33, mid + 4, x + 27, mid + 13, x + 19, mid + 13);
            g.bezierCurveTo(x + 11, mid + 13, x + 5, mid + 4, x + 19, mid - 14);
            g.fill();
          } else drawHeap([id], x + 5, x + 34, mid + 10, 19, 9, 0.75);
          g.textAlign = 'left';
          g.textBaseline = 'alphabetic';
          g.font = `700 13px ${t.font}`;
          g.fillStyle = t.text;
          g.fillText(c.name[lang()], x + 42, mid - 3, maxW - 48);
          g.font = `500 12px ${t.font}`;
          g.fillStyle = t.muted;
          g.fillText(traits(id), x + 42, mid + 12, maxW - 48);
          g.textBaseline = 'top';
          y += rowH;
        }
      }
      g.restore();
    }

    function labLayout(w: number, h: number): { scene: Rect; shelf: Rect; log: Rect } {
      if (w >= 600 && w / h >= 1.1) {
        const lw = Math.max(250, Math.min(300, Math.round(w * 0.33)));
        const sh = Math.max(120, Math.round(h * 0.27));
        return { scene: { x: 0, y: 0, w: w - lw, h: h - sh }, shelf: { x: 0, y: h - sh, w: w - lw, h: sh }, log: { x: w - lw, y: 0, w: lw, h } };
      }
      const h1 = Math.round(h * 0.42);
      const h2 = Math.round(h * 0.22);
      return { scene: { x: 0, y: 0, w, h: h1 }, shelf: { x: 0, y: h1, w, h: h2 }, log: { x: 0, y: h1 + h2, w, h: h - h1 - h2 } };
    }

    /* -------------------------------------------------------------- */
    /* Übersicht                                                       */
    /* -------------------------------------------------------------- */

    function drawOverview(W: number, H: number): void {
      const g = surface.g;
      const t = th();
      const cols = W >= 900 ? 4 : W >= 560 ? 2 : 1;
      const rows = Math.ceil(METHODS.length / cols);
      const pad = 10;
      const cw = (W - pad * (cols + 1)) / cols;
      const ch = (H - pad * (rows + 1)) / rows;
      METHODS.forEach((m, i) => {
        const x = pad + (i % cols) * (cw + pad);
        const y = pad + Math.floor(i / cols) * (ch + pad);
        const box = { x, y, w: cw, h: ch };
        drawCard(g, box, t, t.series[i % 6]!);
        g.save();
        g.textAlign = 'left';
        g.textBaseline = 'top';
        // Foto rechts in der Karte (nur wenn die Karte hoch genug ist); Text rückt zusammen
        const photo = ctx.images.get(m) as (CanvasImageSource & { width: number; height: number }) | null;
        const side = Math.min(ch - 20, 84, cw * 0.3);
        const hasPhoto = !!photo && photo.width > 0 && side >= 44;
        if (hasPhoto) {
          // abgerundet zuschneiden: die Saline ist ein deckendes Foto
          g.save();
          roundRect(g, x + cw - side - 10, y + (ch - side) / 2, side, side, 8);
          g.clip();
          drawImageFit(g, photo, { x: x + cw - side - 10, y: y + (ch - side) / 2, w: side, h: side }, m === 'eindampfen' ? 'cover' : 'contain');
          g.restore();
        }
        const tw = cw - 24 - (hasPhoto ? side + 6 : 0);
        let yy = y + 10;
        g.font = `800 ${cols === 1 ? 13 : 14}px ${t.font}`;
        g.fillStyle = t.text;
        yy = wrapText(METHOD_NAME[m][lang()], x + 12, yy, tw, 17) + 2;
        g.font = `700 12px ${t.font}`;
        g.fillStyle = t.series[0]!;
        yy = wrapText(`${tx('nutzt', 'uses')}: ${METHOD_PROPERTY[m][lang()]}`, x + 12, yy, tw, 15) + 2;
        if (ch > 60) {
          g.font = `500 12px ${t.font}`;
          g.fillStyle = t.muted;
          if (ch < 84) g.fillText(EXAMPLE[m][lang()], x + 12, yy, tw);
          else wrapText(EXAMPLE[m][lang()], x + 12, yy, tw, 15);
        }
        g.restore();
      });
    }

    /* -------------------------------------------------------------- */
    /* Üben                                                           */
    /* -------------------------------------------------------------- */

    let task: SepTask = makeTask(p.qn);
    let verdict: boolean | null = null;
    let tries = 0;
    let badInput = false;
    let score = { right: 0, all: 0 };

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
      if (mode() !== 'labor') {
        ctx.readout('steps', null);
        ctx.readout('best', null);
        return;
      }
      ctx.readout('steps', String(lab.steps.length));
      ctx.readout('best', best ? String(best.length) : '–');
    }

    function doRun(): void {
      const m = p.verfahren as MethodId;
      if (solved(lab)) return;
      const r = step(lab, m);
      const before = r.index >= 0 ? [...lab.portions[r.index]!] : [];
      lab = r.state;
      run = { method: m, before, result: r.result, t: 0 };
      if (prefersReducedMotion() || !r.result.ok) run.t = RUN_T;
      else ctx.clock.play();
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
        if (fresh || changed.has('gemisch')) resetLab();
        const m = mode();
        surface.canvas.setAttribute('aria-label', ctx.t(m === 'labor' ? 'canvasLab' : m === 'uebersicht' ? 'canvasOver' : 'canvasQuiz'));
        updateReadouts();
      },
      action(id) {
        if (id === 'check') runCheck();
        else if (id === 'next') {
          ctx.set({ qn: p.qn >= 999 ? 1 : p.qn + 1, qa: '' });
          return;
        } else if (id === 'run') doRun();
        else if (id === 'reset') resetLab();
        updateReadouts();
        ctx.requestRender();
      },
      tick(dt) {
        if (mode() !== 'labor' || !run || run.t >= RUN_T) {
          ctx.clock.pause();
          return;
        }
        run.t = Math.min(RUN_T, run.t + Math.min(dt, 0.05));
      },
      render() {
        const W = surface.width;
        const H = surface.height;
        surface.begin();
        if (mode() !== 'ueben') sheet.leave();
        const m = mode();
        if (m === 'ueben') return drawQuiz(W, H);
        if (m === 'uebersicht') return drawOverview(W, H);
        const lo = labLayout(W, H);
        drawScene(lo.scene);
        drawShelf(lo.shelf);
        drawLog(lo.log);
      },
      destroy: () => surface.destroy(),
    };
  },
});
