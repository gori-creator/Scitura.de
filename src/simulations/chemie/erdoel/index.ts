import { defineSimulation, drawCard, drawImageFit, prefersReducedMotion, roundRect, Surface, TaskSheet, withAlpha, type Rect } from '../../../sim-core';
import { atomColorsFor, drawAtom, drawSphere, mixColor, type ChemTheme } from '../../../sim-core/chem';
import {
  alkaneBp,
  cf,
  columnT,
  checkTask,
  condenseHeight,
  crackEquation,
  FRACTIONS,
  fracById,
  fractionOfBp,
  landsIn,
  makeTask,
  rng,
  sampleChain,
  supplyAfterCracking,
  T_TOP,
  type FracId,
  type Fraction,
  type OilTask,
} from './model';

const L = (de: string, en: string) => ({ de, en });

type Mode = 'kolonne' | 'cracken' | 'ueben';

/** Höhe der Entnahmestelle je Fraktion (0 = unten, 1 = Kopf) bei Ofentemperatur 400 °C */
const DRAW_T: Record<FracId, number | null> = { gas: null, benzin: 100, kerosin: 215, diesel: 300, rest: null };
const T_REF = 400;
const drawHeight = (id: FracId): number => (id === 'gas' ? 1 : id === 'rest' ? 0 : condenseHeight(DRAW_T[id]!, T_REF));

interface Mol {
  n: number;
  frac: FracId;
  h: number;
  target: number;
  x: number;
  /** 0 = steigt, 1 = läuft ab */
  phase: 0 | 1;
  out: number;
  speed: number;
}

/**
 * Erdöl: fraktionierte Destillation in der Kolonne (aufsteigende Moleküle
 * kondensieren je nach Siedetemperatur), Cracken mit Angebot und Bedarf, Aufgaben.
 */
export default defineSimulation({
  id: 'erdoel',
  layout: { aspect: 1.42, aspectNarrow: 0.55 },
  animated: true,
  animatedIf: (v) => v.mode === 'kolonne',
  images: {
    gas: 'propangasflasche.webp',
    benzin: 'zapfpistole.webp',
    kerosin: 'flugzeug.webp',
    diesel: 'heizoeltank.webp',
    rest: 'strasse.webp',
    probe: 'rohoel-probe.webp',
  },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'kolonne', label: L('Destillationskolonne', 'Distillation column') },
        { value: 'cracken', label: L('Cracken', 'Cracking') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'kolonne',
    },
    { key: 'tf', type: 'number', label: L('Temperatur im Ofen', 'Furnace temperature'), min: 250, max: 450, step: 10, default: 400, unit: '°C', visibleIf: (v) => v.mode === 'kolonne' },
    {
      key: 'fr',
      type: 'choice',
      label: L('Fraktion', 'Fraction'),
      options: FRACTIONS.map((f) => ({ value: f.id, label: f.name })),
      default: 'benzin',
      visibleIf: (v) => v.mode === 'kolonne',
    },
    { key: 'cn', type: 'number', label: L('Kettenlänge', 'Chain length'), min: 10, max: 20, step: 1, default: 12, visibleIf: (v) => v.mode === 'cracken' },
    { key: 'ck', type: 'number', label: L('Spaltstelle nach C-Atom', 'Split after carbon'), min: 2, max: 18, step: 1, default: 8, visibleIf: (v) => v.mode === 'cracken' },
    { key: 'x', type: 'number', label: L('Gecrackter Rückstand', 'Residue cracked'), min: 0, max: 38, step: 1, default: 0, unit: '%', visibleIf: (v) => v.mode === 'cracken' },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 12, placeholder: L('eine Zahl', 'a number'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  actions: [
    { id: 'restart', label: L('Neu starten', 'Restart'), visibleIf: (v) => v.mode === 'kolonne' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'next', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'kolonne'
      ? L('Das Rohöl wird im Ofen verdampft und strömt unten in die Kolonne. Nach oben wird es kühler: Jedes Molekül kondensiert dort, wo die Temperatur unter seine Siedetemperatur fällt.', 'The crude oil is vaporised in the furnace and flows into the bottom of the column. It gets cooler towards the top: each molecule condenses where the temperature falls below its boiling point.')
      : v.mode === 'cracken'
        ? L('Lange Moleküle werden bei hoher Temperatur mit einem Katalysator in kürzere gespalten. Dabei entstehen ein Alkan und ein Alken.', 'Long molecules are split into shorter ones at high temperature with a catalyst. An alkane and an alkene form.')
        : L('Bei Auswahlaufgaben gibst du die Nummer der richtigen Antwort ein.', 'For choice tasks, enter the number of the right answer.'),
  readouts: [
    { key: 'c', label: L('C-Atome', 'Carbon atoms') },
    { key: 'bp', label: L('Siedebereich', 'Boiling range') },
  ],
  presets: [
    { id: 'col', label: L('Destillation bei 400 °C', 'Distillation at 400 °C'), values: { mode: 'kolonne', tf: 400, fr: 'benzin' } },
    { id: 'cold', label: L('Ofen nur 300 °C', 'Furnace only 300 °C'), values: { mode: 'kolonne', tf: 300, fr: 'rest' } },
    { id: 'diesel', label: L('Diesel und Heizöl', 'Diesel and heating oil'), values: { mode: 'kolonne', tf: 400, fr: 'diesel' } },
    { id: 'crack', label: L('C₁₂H₂₆ cracken', 'Cracking C₁₂H₂₆'), values: { mode: 'cracken', cn: 12, ck: 8, x: 0 } },
    { id: 'ethene', label: L('Ethen aus Cracken', 'Ethene from cracking'), values: { mode: 'cracken', cn: 10, ck: 8, x: 20 } },
    { id: 'quiz', label: L('Üben', 'Practice'), values: { mode: 'ueben', qn: 1, qa: '' } },
  ],
  strings: {
    de: {
      canvas: 'Erdöl',
      canvasCol: 'Destillationskolonne mit Ofen; Moleküle steigen auf und werden je nach Siedetemperatur als Gas, Benzin, Kerosin, Diesel oder Rückstand entnommen',
      canvasCrack: 'Spaltung eines langen Alkanmoleküls in ein Alkan und ein Alken, Säulen für Angebot und Bedarf der Fraktionen',
      canvasQuiz: 'Übungsaufgabe zu Erdöl',
    },
    en: {
      canvas: 'Crude oil',
      canvasCol: 'Distillation column with furnace; molecules rise and are drawn off as gas, petrol, kerosene, diesel or residue depending on their boiling point',
      canvasCrack: 'A long alkane molecule splitting into an alkane and an alkene, bars for supply and demand of the fractions',
      canvasQuiz: 'Practice task on crude oil',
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

    let task: OilTask = makeTask(1);
    let verdict: boolean | null = null;
    let tries = 0;
    let badInput = false;
    let score = { right: 0, all: 0 };

    let mols: Mol[] = [];
    let counts: Record<FracId, number> = { gas: 0, benzin: 0, kerosin: 0, diesel: 0, rest: 0 };
    let spawnAcc = 0;
    let flicker = 0;
    const rand = rng(20261208);

    function resetColumn(): void {
      mols = [];
      counts = { gas: 0, benzin: 0, kerosin: 0, diesel: 0, rest: 0 };
      spawnAcc = 0;
    }

    const fracColor = (id: FracId): string => {
      const t = th();
      const k = { gas: 1, benzin: 4, kerosin: 2, diesel: 3, rest: 5 }[id];
      return t.series[k % t.series.length]!;
    };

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


    /** Zickzack-Kette (Skelettformel) mit n C-Atomen; optional Doppelbindung am Anfang */
    function zigzag(x: number, y: number, n: number, step: number, color: string, o: { double?: boolean; width?: number } = {}): number {
      const g = surface.g;
      const dx = step * 0.866;
      const dy = step * 0.5;
      g.save();
      g.strokeStyle = color;
      g.lineWidth = o.width ?? 2;
      g.lineCap = 'round';
      g.lineJoin = 'round';
      g.beginPath();
      for (let i = 0; i < n; i++) {
        const px = x + i * dx;
        const py = y + (i % 2 === 0 ? dy / 2 : -dy / 2);
        if (i === 0) g.moveTo(px, py);
        else g.lineTo(px, py);
      }
      if (n === 1) {
        g.arc(x, y, 2.5, 0, Math.PI * 2);
      }
      g.stroke();
      if (o.double && n >= 2) {
        // zweiter Strich innen
        const ax = x;
        const ay = y + dy / 2;
        const bx = x + dx;
        const by = y - dy / 2;
        const nx = (by - ay) / step;
        const ny = -(bx - ax) / step;
        const off = -step * 0.16;
        g.beginPath();
        g.moveTo(ax + (bx - ax) * 0.15 + nx * off, ay + (by - ay) * 0.15 + ny * off);
        g.lineTo(ax + (bx - ax) * 0.85 + nx * off, ay + (by - ay) * 0.85 + ny * off);
        g.stroke();
      }
      g.restore();
      return (n - 1) * dx;
    }

    /* -------------------------------------------------------------- */
    /* Kolonne                                                        */
    /* -------------------------------------------------------------- */

    type Photo = (CanvasImageSource & { width: number; height: number }) | null;
    const image = (key: string): Photo => ctx.images.get(key) as Photo;

    interface ColGeo {
      stage: Rect;
      card: Rect;
      x: number;
      w: number;
      top: number;
      bottom: number;
      Y: (h: number) => number;
      /** Kachel der Fraktion rechts neben dem Turm */
      tile: (i: number) => Rect;
    }

    function colGeo(W: number, H: number): ColGeo {
      const narrow = W < 600;
      const pad = 8;
      const stage: Rect = narrow ? { x: pad, y: pad, w: W - 2 * pad, h: Math.round(H * 0.6) - pad } : { x: pad, y: pad, w: Math.round(W * 0.62) - pad, h: H - 2 * pad };
      const card: Rect = narrow ? { x: pad, y: stage.y + stage.h + 10, w: W - 2 * pad, h: H - stage.h - 3 * pad - 2 } : { x: stage.x + stage.w + 12, y: pad, w: W - stage.w - 12 - 2 * pad, h: H - 2 * pad };
      const x = stage.x + (narrow ? 95 : Math.round(stage.w * 0.29));
      const w = narrow ? 62 : Math.round(stage.w * 0.23);
      const top = stage.y + (narrow ? 34 : 44);
      const bottom = stage.y + stage.h - (narrow ? 52 : 64);
      const Y = (h: number) => bottom - 16 - h * (bottom - top - 36);
      const tx0 = x + w + (narrow ? 22 : 40);
      const th0 = (stage.h - 16 - 4 * 6) / 5;
      const tile = (i: number): Rect => ({ x: tx0, y: stage.y + 8 + i * (th0 + 6), w: stage.x + stage.w - 8 - tx0, h: th0 });
      return { stage, card, x, w, top, bottom, Y, tile };
    }

    /** Leitung einer Fraktion vom Turm zur Kachel */
    function pipePath(G: ColGeo, id: FracId): [number, number][] {
      const i = FRACTIONS.findIndex((f) => f.id === id);
      const ti = G.tile(i);
      const ty = ti.y + ti.h / 2;
      const cx = G.x + G.w / 2;
      const mid = G.x + G.w + (ti.x - G.x - G.w) * 0.5;
      if (id === 'gas') return [[cx, G.top], [cx, G.top - 18], [mid, G.top - 18], [mid, ty], [ti.x, ty]];
      if (id === 'rest') return [[cx, G.bottom], [cx, G.bottom + 20], [mid, G.bottom + 20], [mid, ty], [ti.x, ty]];
      const y = G.Y(drawHeight(id));
      return [[G.x + G.w, y], [mid, y], [mid, ty], [ti.x, ty]];
    }

    function along(path: [number, number][], f: number): [number, number] {
      let total = 0;
      for (let i = 1; i < path.length; i++) total += Math.hypot(path[i]![0] - path[i - 1]![0], path[i]![1] - path[i - 1]![1]);
      let d = Math.max(0, Math.min(1, f)) * total;
      for (let i = 1; i < path.length; i++) {
        const [ax, ay] = path[i - 1]!;
        const [bx, by] = path[i]!;
        const l = Math.hypot(bx - ax, by - ay);
        if (d <= l || i === path.length - 1) return [ax + ((bx - ax) * d) / (l || 1), ay + ((by - ay) * d) / (l || 1)];
        d -= l;
      }
      return path[0]!;
    }

    function steelPipe(path: [number, number][], width: number, tint?: string): void {
      const g = surface.g;
      const dark = th().dark;
      g.save();
      g.lineJoin = 'round';
      g.lineCap = 'butt';
      const draw = (c: string, w: number) => {
        g.strokeStyle = c;
        g.lineWidth = w;
        g.beginPath();
        path.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
        g.stroke();
      };
      draw(dark ? '#4b5768' : '#76828f', width);
      draw(dark ? '#8793a3' : '#c6ced6', width * 0.62);
      if (tint) draw(withAlpha(tint, 0.75), width * 0.5);
      else draw(dark ? '#a9b4c1' : '#eef2f5', width * 0.22);
      g.restore();
    }

    function step(dt: number): void {
      const tf = p.tf;
      flicker += dt;
      spawnAcc += dt * 22;
      while (spawnAcc >= 1) {
        spawnAcc -= 1;
        const n = sampleChain(rand);
        const frac = landsIn(n, tf);
        const target = frac === 'rest' ? 0 : drawHeight(frac);
        mols.push({ n, frac, h: 0, target, x: 0.15 + rand() * 0.7, phase: frac === 'rest' ? 1 : 0, out: 0, speed: 0.22 + rand() * 0.12 });
      }
      for (const m of mols) {
        if (m.phase === 0) {
          m.h += m.speed * dt;
          m.x += (rand() - 0.5) * dt * 0.6;
          m.x = Math.max(0.1, Math.min(0.9, m.x));
          if (m.h >= m.target) {
            m.h = m.target;
            m.phase = 1;
          }
        } else m.out += dt * (m.frac === 'gas' ? 0.5 : 0.7);
      }
      const keep: Mol[] = [];
      for (const m of mols) {
        if (m.out >= 1) counts[m.frac] += 1;
        else keep.push(m);
      }
      mols = keep;
    }

    function drawColumn(W: number, H: number): void {
      const g = surface.g;
      const t = th();
      const narrow = W < 600;
      const G = colGeo(W, H);
      const st = G.stage;
      const sel = p.fr as FracId;
      const tf = p.tf;
      const pw = narrow ? 9 : 12;
      g.save();
      roundRect(g, st.x, st.y, st.w, st.h, 12);
      g.clip();
      // Himmel und Werksboden
      const ground = G.bottom + (narrow ? 34 : 42);
      const sky = g.createLinearGradient(0, st.y, 0, ground);
      sky.addColorStop(0, t.dark ? '#131d2e' : '#c4dcf0');
      sky.addColorStop(1, t.dark ? '#27344a' : '#f3f6f8');
      g.fillStyle = sky;
      g.fillRect(st.x, st.y, st.w, st.h);
      const soil = g.createLinearGradient(0, ground, 0, st.y + st.h);
      soil.addColorStop(0, t.dark ? '#39414d' : '#bfc5ca');
      soil.addColorStop(1, t.dark ? '#262c36' : '#a2a9b0');
      g.fillStyle = soil;
      g.fillRect(st.x, ground, st.w, st.y + st.h - ground);
      // Leitungen
      for (const f of FRACTIONS) steelPipe(pipePath(G, f.id), pw, f.id === sel ? fracColor(f.id) : undefined);
      // Turm: Standfuß, Stahlmantel mit Hauben, aufgeschnitten
      const wall = narrow ? 5 : 7;
      g.fillStyle = t.dark ? '#5a6678' : '#8d98a5';
      for (const fx of [G.x + 4, G.x + G.w - 12]) g.fillRect(fx, G.bottom - 4, 8, ground - G.bottom + 6);
      const steel = g.createLinearGradient(G.x - wall, 0, G.x + G.w + wall, 0);
      const [s0, s1, s2] = t.dark ? ['#4a5668', '#98a5b5', '#3f4a5a'] : ['#8995a2', '#f0f3f6', '#76828f'];
      steel.addColorStop(0, s0!);
      steel.addColorStop(0.3, s1!);
      steel.addColorStop(1, s2!);
      g.fillStyle = steel;
      const cap = narrow ? 14 : 20;
      g.beginPath();
      g.moveTo(G.x - wall, G.top + cap);
      g.quadraticCurveTo(G.x - wall, G.top - wall, G.x + G.w / 2, G.top - wall);
      g.quadraticCurveTo(G.x + G.w + wall, G.top - wall, G.x + G.w + wall, G.top + cap);
      g.lineTo(G.x + G.w + wall, G.bottom - cap);
      g.quadraticCurveTo(G.x + G.w + wall, G.bottom + wall, G.x + G.w / 2, G.bottom + wall);
      g.quadraticCurveTo(G.x - wall, G.bottom + wall, G.x - wall, G.bottom - cap);
      g.closePath();
      g.fill();
      g.strokeStyle = t.dark ? '#c3ccd6' : '#5d6874';
      g.lineWidth = 1.2;
      g.stroke();
      g.save();
      g.beginPath();
      g.moveTo(G.x, G.top + cap);
      g.quadraticCurveTo(G.x, G.top, G.x + G.w / 2, G.top);
      g.quadraticCurveTo(G.x + G.w, G.top, G.x + G.w, G.top + cap);
      g.lineTo(G.x + G.w, G.bottom - cap);
      g.quadraticCurveTo(G.x + G.w, G.bottom, G.x + G.w / 2, G.bottom);
      g.quadraticCurveTo(G.x, G.bottom, G.x, G.bottom - cap);
      g.closePath();
      g.clip();
      // unten heiß, oben kühl
      const inner = g.createLinearGradient(0, G.bottom, 0, G.top);
      const heat = Math.max(0, Math.min(1, (tf - 250) / 200));
      inner.addColorStop(0, mixColor(t.dark ? '#4a2a18' : '#ffd9b0', t.dark ? '#8a3a12' : '#ff9d55', heat));
      inner.addColorStop(0.45, t.dark ? '#3a3038' : '#fff0dd');
      inner.addColorStop(1, t.dark ? '#1b2a44' : '#dcebfa');
      g.fillStyle = inner;
      g.fillRect(G.x, G.top, G.w, G.bottom - G.top);
      // Dampfschwaden
      for (let i = 0; i < 7; i++) {
        const vy = G.bottom - ((i * 0.147 + 0.05) % 1) * (G.bottom - G.top);
        const vx = G.x + G.w * (0.3 + 0.4 * ((i * 0.37) % 1));
        const vr = G.w * 0.42;
        const vg = g.createRadialGradient(vx, vy, 1, vx, vy, vr);
        vg.addColorStop(0, withAlpha('#ffffff', t.dark ? 0.09 : 0.5));
        vg.addColorStop(1, withAlpha('#ffffff', 0));
        g.fillStyle = vg;
        g.fillRect(vx - vr, vy - vr, vr * 2, vr * 2);
      }
      // Sumpf: zähflüssiger Rückstand
      g.fillStyle = t.dark ? '#120d0a' : '#33251c';
      g.fillRect(G.x, G.bottom - (narrow ? 13 : 17), G.w, 40);
      // Glockenböden: Blech, dünne Flüssigkeitsschicht in der Farbe der Fraktion, Glocken
      for (let k = 1; k < 9; k++) {
        const y = G.Y(k / 9);
        const left = k % 2 === 1;
        const x0 = left ? G.x : G.x + G.w * 0.24;
        const x1 = left ? G.x + G.w * 0.76 : G.x + G.w;
        const liquid = fracColor(fractionOfBp(columnT(k / 9, tf)));
        g.fillStyle = withAlpha(liquid, 0.45);
        g.fillRect(x0, y - 5, x1 - x0, 5);
        g.fillStyle = t.dark ? '#aab5c2' : '#6a7683';
        g.fillRect(x0, y, x1 - x0, 2.5);
        // Überlauf
        const wx = left ? x1 - 2 : x0;
        g.fillRect(wx, y - 7, 2, narrow ? 15 : 20);
        const bells = 3;
        for (let b = 0; b < bells; b++) {
          const bx = x0 + ((x1 - x0) * (b + 0.5)) / bells;
          const bw = narrow ? 5 : 7;
          g.fillStyle = t.dark ? '#c5ced8' : '#8b97a4';
          g.beginPath();
          g.moveTo(bx - bw, y - 2);
          g.lineTo(bx - bw, y - 5);
          g.quadraticCurveTo(bx, y - (narrow ? 11 : 14), bx + bw, y - 5);
          g.lineTo(bx + bw, y - 2);
          g.closePath();
          g.fill();
        }
      }
      g.restore();
      // Röhrenofen links, Rohöl kommt von oben
      const fy = G.Y(0);
      const ow = narrow ? 50 : Math.min(86, G.x - st.x - 34);
      const ox = st.x + (narrow ? 6 : 12);
      const oTop = fy - (narrow ? 34 : 48);
      const oh = ground - oTop;
      // Rohöl-Probe im Glas über dem Ofen
      const ps = narrow ? 40 : 54;
      const cx = ox + ow / 2;
      // Glas etwas nach links, damit die Temperaturskala frei bleibt
      const jx = st.x + ps / 2 + (narrow ? 0 : 4);
      const jarY = oTop - ps - (narrow ? 22 : 26);
      steelPipe([[jx, jarY + ps - 6], [jx, oTop + 8]], pw);
      const probe = image('probe');
      if (probe) drawImageFit(g, probe, { x: jx - ps / 2, y: jarY, w: ps, h: ps });
      else {
        g.fillStyle = '#1d130c';
        roundRect(g, jx - ps * 0.3, jarY + ps * 0.25, ps * 0.6, ps * 0.7, 5);
        g.fill();
      }
      text(tx('Rohöl', 'Crude oil'), st.x + 8, jarY - 6, { size: narrow ? 11 : 13, weight: 700 });
      steelPipe([[ox + ow - 4, fy], [G.x + 1, fy]], pw, '#e07a2c');
      // Schornstein und Ziegelmauer
      const bg = g.createLinearGradient(ox, 0, ox + ow, 0);
      bg.addColorStop(0, t.dark ? '#7d4433' : '#c0715a');
      bg.addColorStop(1, t.dark ? '#5a2f23' : '#96503d');
      g.fillStyle = bg;
      roundRect(g, ox, oTop, ow, oh, 4);
      g.fill();
      g.strokeStyle = withAlpha('#f4e3d8', t.dark ? 0.2 : 0.4);
      g.lineWidth = 1;
      g.beginPath();
      const br = narrow ? 7 : 9;
      for (let row = 0; oTop + row * br < ground; row++) {
        const y = oTop + row * br;
        g.moveTo(ox, y);
        g.lineTo(ox + ow, y);
        for (let bx = ox + (row % 2 ? br : br * 2); bx < ox + ow; bx += br * 2) {
          g.moveTo(bx, y);
          g.lineTo(bx, Math.min(ground, y + br));
        }
      }
      g.stroke();
      // Feuerraum mit Flammen
      const fr: Rect = { x: ox + ow * 0.14, y: oTop + oh * 0.36, w: ow * 0.72, h: oh * 0.5 };
      roundRect(g, fr.x, fr.y, fr.w, fr.h, 5);
      g.fillStyle = '#1c0f0a';
      g.fill();
      g.save();
      g.clip();
      const glow = g.createRadialGradient(cx, fr.y + fr.h, 2, cx, fr.y + fr.h, fr.w * 0.7);
      glow.addColorStop(0, withAlpha('#ff9a2e', 0.5 + 0.4 * heat));
      glow.addColorStop(1, withAlpha('#ff5a00', 0));
      g.fillStyle = glow;
      g.fillRect(fr.x, fr.y, fr.w, fr.h);
      for (let i = 0; i < 4; i++) {
        const x = fr.x + fr.w * (0.14 + i * 0.24);
        const base = fr.y + fr.h;
        const fh = fr.h * (0.5 + heat * 0.42) * (0.86 + 0.14 * Math.sin(flicker * 7 + i * 2));
        for (const [c, k] of [['#ff7a1a', 1], ['#ffd257', 0.6]] as const) {
          g.fillStyle = c;
          g.beginPath();
          g.moveTo(x - fr.w * 0.12 * k, base);
          g.quadraticCurveTo(x - fr.w * 0.12 * k, base - fh * 0.5 * k, x, base - fh * k);
          g.quadraticCurveTo(x + fr.w * 0.12 * k, base - fh * 0.5 * k, x + fr.w * 0.12 * k, base);
          g.fill();
        }
      }
      g.restore();
      // Temperatur des Ofens auf Plakette
      const lab = `${tf} °C`;
      const ls = narrow ? 11 : 13;
      g.font = `800 ${ls}px ${t.font}`;
      const lw = Math.min(ow - 2, g.measureText(lab).width + 10);
      roundRect(g, cx - lw / 2, oTop + 4, lw, ls + 6, 5);
      g.fillStyle = withAlpha('#ffffff', 0.94);
      g.fill();
      text(lab, cx, oTop + 4 + (ls + 6) / 2 + 0.5, { size: ls, weight: 800, align: 'center', base: 'middle', color: '#a33c07' });
      text(tx('Ofen', 'Furnace'), cx, ground + (narrow ? 13 : 16), { size: narrow ? 11 : 13, weight: 700, align: 'center' });
      // Temperaturskala links am Turm
      const skew = oTop - (narrow ? 4 : 8);
      for (const T of [T_TOP, 100, 200, 300, 400]) {
        if (T > tf) continue;
        const y = G.Y(condenseHeight(T, tf));
        g.strokeStyle = t.text;
        g.lineWidth = 1.5;
        g.beginPath();
        g.moveTo(G.x - wall - 5, y);
        g.lineTo(G.x - wall, y);
        g.stroke();
        if (y < skew || !narrow) if (Math.abs(y - fy) > 14) text(`${T} °C`, G.x - wall - 8, y, { size: narrow ? 11 : 12, weight: 700, align: 'right', base: 'middle' });
      }
      // Moleküle
      for (const m of mols) {
        let x = G.x + G.w * m.x;
        let y = m.phase === 0 || m.out === 0 ? G.Y(m.h) : G.Y(m.target);
        if (m.phase === 1 && m.out > 0) {
          const path = pipePath(G, m.frac);
          const [ex, ey] = path[0]!;
          if (m.out < 0.35) {
            x += (ex - x) * (m.out / 0.35);
            y += (ey - y) * (m.out / 0.35);
          } else [x, y] = along(path, (m.out - 0.35) / 0.65);
        }
        const len = Math.min(5, Math.max(1, Math.round(m.n / 4)));
        const c = fracColor(m.frac);
        if (m.n <= 4) drawSphere(g, x, y, narrow ? 3 : 3.8, c, { dark: t.dark });
        else {
          const sz = narrow ? 4.5 : 6;
          const x0 = x - (len * sz * 0.866) / 2;
          zigzag(x0, y, len + 1, sz, t.dark ? '#0b111c' : '#ffffff', { width: narrow ? 3.6 : 4.6 });
          zigzag(x0, y, len + 1, sz, c, { width: narrow ? 2 : 2.6 });
        }
      }
      // Kacheln der Fraktionen mit Foto
      FRACTIONS.forEach((f, i) => drawTile(G.tile(i), f, f.id === sel, narrow));
      g.restore();
      drawInfo(G.card, narrow);
    }

    /** Foto in ein Feld einpassen: breite Fotos und Fotos mit Hintergrund füllen das Feld */
    function productPhoto(id: FracId, b: Rect): void {
      const g = surface.g;
      const img = image(id);
      if (!img) {
        // Ersatz: Tropfen in der Farbe der Fraktion
        const cx = b.x + b.w / 2;
        const s = Math.min(b.w, b.h) * 0.36;
        g.fillStyle = fracColor(id);
        g.beginPath();
        g.moveTo(cx, b.y + b.h / 2 - s);
        g.bezierCurveTo(cx + s * 1.2, b.y + b.h / 2 + s * 0.4, cx + s * 0.6, b.y + b.h / 2 + s, cx, b.y + b.h / 2 + s);
        g.bezierCurveTo(cx - s * 0.6, b.y + b.h / 2 + s, cx - s * 1.2, b.y + b.h / 2 + s * 0.4, cx, b.y + b.h / 2 - s);
        g.fill();
        return;
      }
      g.save();
      roundRect(g, b.x, b.y, b.w, b.h, 6);
      g.clip();
      if (id === 'rest' || id === 'diesel') {
        const k = Math.max(b.w / img.width, b.h / img.height);
        g.drawImage(img, b.x + (b.w - img.width * k) / 2, b.y + (b.h - img.height * k) * 0.6, img.width * k, img.height * k);
      } else {
        g.fillStyle = th().dark ? '#33435a' : '#e6eef6';
        g.fillRect(b.x, b.y, b.w, b.h);
        drawImageFit(g, img, { x: b.x + 3, y: b.y + 3, w: b.w - 6, h: b.h - 6 });
      }
      g.restore();
    }

    const bpText = (f: Fraction) => (f.bp[0] === null ? `< ${f.bp[1]} °C` : f.bp[1] === null ? `> ${f.bp[0]} °C` : `${f.bp[0]}–${f.bp[1]} °C`);

    function drawTile(b: Rect, f: Fraction, on: boolean, narrow: boolean): void {
      const g = surface.g;
      const t = th();
      const c = fracColor(f.id);
      roundRect(g, b.x, b.y, b.w, b.h, 9);
      g.fillStyle = t.dark ? '#1a2434' : '#ffffff';
      g.fill();
      if (on) {
        g.fillStyle = withAlpha(c, t.dark ? 0.22 : 0.1);
        g.fill();
      }
      g.strokeStyle = on ? c : withAlpha(t.muted, 0.5);
      g.lineWidth = on ? 3 : 1.2;
      g.stroke();
      const fs = narrow ? 12.5 : 14;
      // Lange Namen ohne Leerzeichen („Raffineriegas“): Das Foto wird schmaler, damit der Name in 11 px passt
      g.font = `800 11px ${t.font}`;
      const longest = Math.max(...f.name[lang()].split(' ').map((q) => g.measureText(q).width));
      const s = Math.max(28, Math.min(b.h - 12, b.w * 0.4, b.w - longest - 20));
      productPhoto(f.id, { x: b.x + 6, y: b.y + (b.h - s) / 2, w: s, h: s });
      const x = b.x + s + 13;
      const maxW = b.x + b.w - x - 6;
      // Name bei Bedarf in zwei Zeilen
      const g2 = surface.g;
      g2.font = `800 ${fs}px ${t.font}`;
      const name = f.name[lang()];
      let lines = [name];
      if (g2.measureText(name).width > maxW) {
        const sp = name.indexOf(' ');
        if (sp > 0) lines = [name.slice(0, sp), name.slice(sp + 1)];
      }
      const lh = fs * 1.18;
      const total = lines.length + 2;
      let y = b.y + b.h / 2 - ((total - 1) * lh) / 2;
      for (const l of lines) {
        text(l, x, y, { size: fitSize(l, fs, 800, maxW), weight: 800, color: on ? c : t.text, base: 'middle' });
        y += lh;
      }
      text(`C${f.c[0]}–C${f.c[1]}${f.id === 'rest' ? '+' : ''}`, x, y, { size: fs - 1.5, weight: 600, base: 'middle' });
      text(bpText(f), x, y + lh, { size: fs - 1.5, weight: 600, color: t.muted, base: 'middle' });
    }

    function drawInfo(box: Rect, narrow: boolean): void {
      const g = surface.g;
      const t = th();
      const f = fracById(p.fr);
      drawCard(g, box, t, fracColor(f.id));
      const r = { x: box.x + 12, y: box.y + 10, w: box.w - 24, h: box.h - 18 };
      const fs = narrow ? 12.5 : 13.5;
      let y = r.y + fs;
      text(f.name[lang()], r.x, y + 4, { size: fitSize(f.name[lang()], narrow ? 17 : 21, 800, r.w), weight: 800, color: fracColor(f.id) });
      y += narrow ? 26 : 34;
      const rows: [string, string][] = [
        [tx('C-Atome', 'Carbon atoms'), `${f.c[0]} ${tx('bis', 'to')} ${f.c[1]}${f.id === 'rest' ? tx(' und mehr', ' and more') : ''}`],
        [tx('Siedebereich', 'Boiling range'), f.bp[0] === null ? `${tx('unter', 'below')} ${f.bp[1]} °C` : f.bp[1] === null ? `${tx('über', 'above')} ${f.bp[0]} °C` : `${f.bp[0]}–${f.bp[1]} °C`],
        [tx('Bei 20 °C', 'At 20 °C'), f.state[lang()]],
      ];
      const keyW = narrow ? 96 : Math.min(118, Math.max(84, r.w * 0.45));
      for (const [k, v] of rows) {
        text(k, r.x, y, { size: fs - 1, weight: 500, color: t.muted });
        // Passt der Wert nicht neben den Namen, steht er eingerückt in der nächsten Zeile
        if (fitSize(v, fs, 700, r.w - keyW) < fs && fitSize(v, fs, 700, r.w - 12) === fs) y += fs * 1.3;
        const vx = fitSize(v, fs, 700, r.w - keyW) < fs ? r.x + 12 : r.x + keyW;
        text(v, vx, y, { size: fitSize(v, fs, 700, r.x + r.w - vx), weight: 700 });
        y += fs * 1.45;
      }
      g.font = `500 ${Math.max(11, fs)}px ${t.font}`;
      g.fillStyle = t.text;
      g.textAlign = 'left';
      g.textBaseline = 'alphabetic';
      y = wrapText(`${tx('Verwendung', 'Uses')}: ${f.uses[lang()]}`, r.x, y + 2, r.w, fs * 1.35) + 2;
      // typisches Molekül
      const step = narrow ? 9 : 11;
      const mw = (f.typical - 1) * step * 0.866;
      const scale = Math.min(1, r.w / (mw + 10));
      // Reicht die Höhe nicht für Beispielmolekül und alle Anteile, entfällt das Beispiel
      const caughtH = fs * 2.6 + 8 + FRACTIONS.length * ((narrow ? 11 : 14) + 5);
      const showExample = narrow || y + (narrow ? 46 : 54) + fs * 1.3 + caughtH <= r.y + r.h;
      if (showExample && f.typical <= 4) {
        text(`${tx('z. B.', 'e.g.')} ${tx('Propan', 'propane')} C₃H₈`, r.x, y + 12, { size: fs - 1, weight: 600, color: t.muted });
        zigzag(r.x + (narrow ? 150 : 170), y + 8, 3, step * 1.4, fracColor(f.id), { width: 2.5 });
      } else if (showExample) {
        const ex = `${tx('z. B.', 'e.g.')} ${cf(f.typical, 2 * f.typical + 2)}`;
        const exBp = `(${tx('Siedetemperatur', 'boiling point')} ${ctx.fmt.num(alkaneBp(f.typical), 0)} °C)`;
        // Beispiel und Siedetemperatur in zwei Zeilen, wenn sie nebeneinander nicht passen
        const exTwo = fitSize(`${ex} ${exBp}`, fs - 1, 600, r.w) < fs - 1;
        text(exTwo ? ex : `${ex} ${exBp}`, r.x, y + 12, { size: fs - 1, weight: 600, color: t.muted });
        if (exTwo) {
          y += fs * 1.3;
          text(exBp, r.x, y + 12, { size: fs - 1, weight: 600, color: t.muted });
        }
        zigzag(r.x + 4, y + 30, f.typical, step * scale, fracColor(f.id), { width: 2.5 });
      }
      if (showExample) y += narrow ? 46 : 54;
      // aufgefangene Mengen
      const total = Object.values(counts).reduce((a, b) => a + b, 0);
      if (!narrow || y + 60 < r.y + r.h) {
        const caught = tx('Aufgefangen (Anteil der Moleküle)', 'Collected (share of molecules)');
        if (fitSize(caught, fs - 1, 700, r.w) < fs - 1) {
          // zweizeilig: „Aufgefangen“ / „(Anteil der Moleküle)“
          const cut = caught.indexOf(' (');
          text(caught.slice(0, cut), r.x, y, { size: fs - 1, weight: 700 });
          y += fs * 1.3;
          text(caught.slice(cut + 1), r.x, y, { size: fs - 1, weight: 500, color: t.muted });
        } else text(caught, r.x, y, { size: fs - 1, weight: 700 });
        y += 8;
        const bh = narrow ? 11 : 14;
        const nameW = narrow ? 74 : 96;
        for (const fr of FRACTIONS) {
          const share = total ? (100 * counts[fr.id]) / total : 0;
          const bw = ((r.w - nameW - 44) * share) / 100;
          text(fr.name[lang()].split(' ')[0]!, r.x, y + bh, { size: fitSize(fr.name[lang()].split(' ')[0]!, fs - 2, 600, nameW - 4), weight: 600, color: t.muted });
          g.fillStyle = withAlpha(fracColor(fr.id), fr.id === f.id ? 0.95 : 0.5);
          g.fillRect(r.x + nameW, y + 2, Math.max(1, bw), bh);
          text(`${ctx.fmt.num(share, 0)} %`, r.x + nameW + bw + 4, y + bh, { size: fs - 2, weight: 600 });
          y += bh + 5;
        }
        y += 8;
        if (y + 40 < r.y + r.h) {
          g.font = `500 ${Math.max(11, fs - 1)}px ${t.font}`;
          g.fillStyle = t.muted;
          wrapText(tx('Von oben nach unten: längere Moleküle, höhere Siedetemperatur, zähflüssiger, schwerer entzündlich, dunkler.', 'From top to bottom: longer molecules, higher boiling point, more viscous, harder to ignite, darker.'), r.x, y + 4, r.w, (fs - 1) * 1.35, r.y + r.h);
        }
      }
    }

    /* -------------------------------------------------------------- */
    /* Cracken                                                        */
    /* -------------------------------------------------------------- */

    /** Kette als Kugel-Stab-Modell: C-Atome im Zickzack mit H-Atomen; am Anfang optional eine Doppelbindung */
    function ballChain(x: number, y: number, n: number, st: number, o: { double?: boolean } = {}): number {
      const g = surface.g;
      const t = th();
      const colors = atomColorsFor(t);
      const dx = st * 0.866;
      const dy = st * 0.5;
      const rc = st * 0.27;
      const rh = st * 0.17;
      const at = (i: number): [number, number] => [x + i * dx, y + (i % 2 === 0 ? dy / 2 : -dy / 2)];
      const hs: [number, number, number, number][] = [];
      for (let i = 0; i < n; i++) {
        const [cx, cy] = at(i);
        const s = i % 2 === 0 ? 1 : -1;
        // die ersten zwei C-Atome der Doppelbindung tragen je ein H weniger
        const pair = o.double && i < 2 ? [0] : [-1, 1];
        for (const k of pair) hs.push([cx, cy, cx + k * st * 0.22, cy + s * st * 0.56]);
        if (i === 0) hs.push([cx, cy, cx - st * 0.55, cy - s * st * 0.16]);
        if (i === n - 1) hs.push([cx, cy, cx + st * 0.55, cy - s * st * 0.16]);
      }
      g.save();
      g.lineCap = 'round';
      g.strokeStyle = t.dark ? '#8d99a8' : '#8b95a1';
      g.lineWidth = Math.max(1.5, st * 0.09);
      g.beginPath();
      for (const [ax, ay, bx, by] of hs) {
        g.moveTo(ax, ay);
        g.lineTo(bx, by);
      }
      g.stroke();
      g.lineWidth = Math.max(2, st * 0.12);
      g.beginPath();
      for (let i = 1; i < n; i++) {
        const [ax, ay] = at(i - 1);
        const [bx, by] = at(i);
        if (i === 1 && o.double) {
          const nx = (-(by - ay) / st) * st * 0.12;
          const ny = ((bx - ax) / st) * st * 0.12;
          for (const k of [-1, 1]) {
            g.moveTo(ax + nx * k, ay + ny * k);
            g.lineTo(bx + nx * k, by + ny * k);
          }
        } else {
          g.moveTo(ax, ay);
          g.lineTo(bx, by);
        }
      }
      g.stroke();
      g.restore();
      for (const [, , bx, by] of hs) drawAtom(g, { symbol: 'H', x: bx, y: by, radius: rh, scale: 1, colors, theme: t, label: false });
      for (let i = 0; i < n; i++) {
        const [cx, cy] = at(i);
        drawAtom(g, { symbol: 'C', x: cx, y: cy, radius: rc, scale: 1, colors, theme: t, label: false });
      }
      return (n - 1) * dx;
    }

    function drawCrack(W: number, H: number): void {
      const g = surface.g;
      const t = th();
      const narrow = W < 600;
      const n = Math.round(p.cn);
      const k = Math.max(2, Math.min(n - 2, Math.round(p.ck)));
      const e = crackEquation(n, k);
      const fs = narrow ? 13 : 15;
      const box: Rect = { x: 8, y: 8, w: W - 16, h: Math.round(H * (narrow ? 0.5 : 0.54)) - 8 };
      // heißer Reaktor
      g.save();
      roundRect(g, box.x, box.y, box.w, box.h, 12);
      g.clip();
      const bg = g.createLinearGradient(0, box.y, 0, box.y + box.h);
      bg.addColorStop(0, t.dark ? '#1c2434' : '#fdf6ee');
      bg.addColorStop(0.5, t.dark ? '#5a2c14' : '#ffd2a1');
      bg.addColorStop(1, t.dark ? '#1c2434' : '#fdf6ee');
      g.fillStyle = bg;
      g.fillRect(box.x, box.y, box.w, box.h);
      const step = Math.min(narrow ? 24 : 34, (box.w - 56) / ((n - 1) * 0.866 + 1.2));
      const full = (n - 1) * step * 0.866;
      const startX = box.x + (box.w - full) / 2;
      const y1 = box.y + box.h * (narrow ? 0.25 : 0.27);
      const yc = box.y + box.h * 0.5;
      const y2 = box.y + box.h * (narrow ? 0.71 : 0.72);
      // Schicht aus Katalysatorkörnern
      const gr = narrow ? 5 : 7;
      for (let row = 0; row < 3; row++)
        for (let x = box.x + (row % 2 ? gr : 0); x < box.x + box.w + gr; x += gr * 2) drawSphere(g, x, yc + (row - 1) * gr * 1.7, gr, t.dark ? '#b59a72' : '#d9c29a', { dark: t.dark });
      const heatLab = tx('Hitze und Katalysator', 'heat and catalyst');
      g.font = `700 ${fs}px ${t.font}`;
      const hw = g.measureText(heatLab).width + 24;
      roundRect(g, box.x + box.w / 2 - hw / 2, yc - fs * 0.9, hw, fs * 1.8, fs * 0.9);
      g.fillStyle = withAlpha(t.dark ? '#0f1624' : '#ffffff', 0.94);
      g.fill();
      text(heatLab, box.x + box.w / 2, yc + 0.5, { size: fs, weight: 700, align: 'center', base: 'middle', color: t.series[3] });
      text(tx('Spaltung eines langen Moleküls', 'Splitting a long molecule'), box.x + 14, box.y + 8 + fs, { size: fs + 1, weight: 800 });
      // Ausgangsstoff
      ballChain(startX, y1, n, step);
      text(cf(n, 2 * n + 2), box.x + box.w - 14, box.y + 8 + fs, { size: fs + 1, weight: 800, align: 'right' });
      // Schnittstelle
      const cutX = startX + (k - 0.5) * step * 0.866;
      g.save();
      g.setLineDash([5, 4]);
      g.strokeStyle = t.series[1]!;
      g.lineWidth = 2.5;
      g.beginPath();
      g.moveTo(cutX, y1 - step * 1.05);
      g.lineTo(cutX, y1 + step * 1.05);
      g.stroke();
      g.restore();
      // Produkte: Alkan links, Alken rechts
      const gap = step * 1.5;
      const x1 = startX - gap / 2;
      const w1 = ballChain(x1, y2, k, step);
      const x2 = startX + k * step * 0.866 + gap / 2;
      const w2 = ballChain(x2, y2, n - k, step, { double: true });
      const ly = y2 + step * 0.9 + fs + 2;
      const name1 = `${tx('Alkan', 'alkane')} ${cf(e.alkane[0], e.alkane[1])}`;
      const name2 = `${tx('Alken', 'alkene')} ${cf(e.alkene[0], e.alkene[1])}`;
      g.font = `800 ${fs}px ${t.font}`;
      const half1 = g.measureText(name1).width / 2;
      const half2 = g.measureText(name2).width / 2;
      let c1 = Math.max(box.x + 12 + half1, x1 + w1 / 2);
      let c2 = Math.min(box.x + box.w - 12 - half2, x2 + w2 / 2);
      const lack = c1 + half1 + 14 - (c2 - half2);
      if (lack > 0) {
        const down = Math.min(lack, c1 - half1 - box.x - 12);
        c1 -= down;
        c2 += lack - down;
      }
      text(name1, c1, ly, { size: fs, weight: 800, align: 'center', color: t.series[0] });
      text(name2, c2, ly, { size: fs, weight: 800, align: 'center', color: t.series[4] });
      const sub = tx(`Alkan: Fraktion ${fracById(landsIn(e.alkane[0], 999)).name.de} · Alken: Doppelbindung, entfärbt Bromwasser`, `Alkane: ${fracById(landsIn(e.alkane[0], 999)).name.en.toLowerCase()} fraction · alkene: double bond, decolourises bromine water`);
      g.font = `600 12px ${t.font}`;
      g.fillStyle = t.text;
      g.textAlign = 'left';
      g.textBaseline = 'alphabetic';
      const one = g.measureText(sub).width <= box.w - 28;
      wrapText(sub, box.x + 14, box.y + box.h - (one ? 10 : 25), box.w - 28, 15);
      g.restore();
      let y = box.y + box.h + (narrow ? 20 : 22);
      const pad = 14;
      // Angebot und Bedarf
      const supply = supplyAfterCracking(p.x);
      const chart = { x: pad, y, w: W - 2 * pad, h: H - y - pad };
      text(tx('Angebot aus Rohöl und Bedarf in %', 'Supply from crude oil and demand in %'), chart.x, chart.y + 4, { size: fs - 1, weight: 700 });
      const top = chart.y + (narrow ? 34 : 18);
      const icon = Math.min(narrow ? 44 : 56, chart.w / FRACTIONS.length - 10);
      const base = chart.y + chart.h - icon - 16;
      const vMax = 45;
      const Y = (v: number) => base - (v / vMax) * (base - top);
      const gw = chart.w / FRACTIONS.length;
      g.strokeStyle = t.axis;
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(chart.x, base);
      g.lineTo(chart.x + chart.w, base);
      g.stroke();
      FRACTIONS.forEach((f, i) => {
        const gx = chart.x + i * gw;
        const bw = gw * 0.3;
        const a = supply[f.id];
        g.fillStyle = withAlpha(fracColor(f.id), 0.9);
        g.fillRect(gx + gw * 0.15, Y(a), bw, base - Y(a));
        g.strokeStyle = t.text;
        g.lineWidth = 1.5;
        g.setLineDash([4, 3]);
        g.strokeRect(gx + gw * 0.15 + bw + 3, Y(f.demand), bw, base - Y(f.demand));
        g.setLineDash([]);
        text(ctx.fmt.num(a, 0), gx + gw * 0.15 + bw / 2, Y(a) - 4, { size: narrow ? 11 : 12.5, weight: 700, align: 'center' });
        text(ctx.fmt.num(f.demand, 0), gx + gw * 0.15 + bw * 1.5 + 3, Y(f.demand) - 4, { size: narrow ? 11 : 12.5, weight: 600, color: t.muted, align: 'center' });
        const nm = f.name[lang()].split(' ')[0]!;
        text(nm, gx + gw / 2, base + 15, { size: fitSize(nm, narrow ? 11 : 13, 700, gw - 4), weight: 700, align: 'center' });
        productPhoto(f.id, { x: gx + gw / 2 - icon * 0.65, y: base + 21, w: icon * 1.3, h: icon });
      });
      text(tx('farbig: Angebot · gestrichelt: Bedarf (Beispielwerte)', 'coloured: supply · dashed: demand (example values)'), chart.x + chart.w, chart.y + (narrow ? 18 : 4), { size: narrow ? 11 : 12, weight: 500, color: t.muted, align: 'right' });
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
      if (mode() === 'kolonne') {
        const f = fracById(p.fr);
        ctx.readout('c', `${f.c[0]}–${f.c[1]}${f.id === 'rest' ? '+' : ''}`);
        ctx.readout('bp', f.bp[0] === null ? `< ${f.bp[1]} °C` : f.bp[1] === null ? `> ${f.bp[0]} °C` : `${f.bp[0]}–${f.bp[1]} °C`);
      } else {
        ctx.readout('c', null);
        ctx.readout('bp', null);
      }
    }

    function prefill(): void {
      // Kolonne beim Start schon gefüllt zeigen (auch für Standbilder)
      resetColumn();
      for (let i = 0; i < 200; i++) step(0.05);
    }

    return {
      update(changed, source) {
        const fresh = source === 'init' || source === 'replace';
        if (source === 'input' && changed.has('cn') && p.ck > p.cn - 2) {
          ctx.set({ ck: Math.round(p.cn) - 2 });
          return;
        }
        if (fresh || changed.has('tf')) prefill();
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
        surface.canvas.setAttribute('aria-label', ctx.t(m === 'kolonne' ? 'canvasCol' : m === 'cracken' ? 'canvasCrack' : 'canvasQuiz'));
        updateReadouts();
        if (m === 'kolonne' && !prefersReducedMotion()) ctx.clock.play();
      },
      action(id) {
        if (id === 'restart') {
          resetColumn();
          if (!prefersReducedMotion()) ctx.clock.play();
        } else if (id === 'check') runCheck();
        else if (id === 'next') {
          ctx.set({ qn: p.qn >= 999 ? 1 : p.qn + 1, qa: '' });
          return;
        }
        updateReadouts();
        ctx.requestRender();
      },
      tick(dt) {
        if (mode() !== 'kolonne') {
          ctx.clock.pause();
          return;
        }
        step(Math.min(dt, 0.05));
      },
      render() {
        const W = surface.width;
        const H = surface.height;
        surface.begin();
        if (mode() !== 'ueben') sheet.leave();
        const m = mode();
        if (m === 'ueben') return drawQuiz(W, H);
        if (m === 'cracken') return drawCrack(W, H);
        drawColumn(W, H);
      },
      destroy: () => surface.destroy(),
    };
  },
});
