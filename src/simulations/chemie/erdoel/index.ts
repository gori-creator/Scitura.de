import { defineSimulation, drawImageFit, prefersReducedMotion, roundRect, Surface, withAlpha } from '../../../sim-core';
import { type ChemTheme } from '../../../sim-core/chem';
import {
  alkaneBp,
  cf,
  checkTask,
  condenseHeight,
  crackEquation,
  FRACTIONS,
  fracById,
  landsIn,
  makeTask,
  rng,
  sampleChain,
  supplyAfterCracking,
  T_TOP,
  type FracId,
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
  layout: { aspect: 1.55, aspectNarrow: 0.62 },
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

    interface ColGeo {
      x: number;
      w: number;
      top: number;
      bottom: number;
      Y: (h: number) => number;
    }

    function colGeo(W: number, H: number): ColGeo {
      const narrow = W < 600;
      const pad = narrow ? 12 : 20;
      const x = narrow ? 64 : 120;
      const w = narrow ? 64 : 92;
      const top = pad + 30;
      const bottom = H - (narrow ? H * 0.42 : pad + 26);
      const Y = (h: number) => bottom - 14 - h * (bottom - top - 28);
      return { x, w, top, bottom, Y };
    }

    function step(dt: number): void {
      const tf = p.tf;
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
      const sel = p.fr as FracId;
      const tf = p.tf;
      // Temperaturverlauf als Hintergrund im Turm
      const grad = g.createLinearGradient(0, G.bottom, 0, G.top);
      grad.addColorStop(0, withAlpha(t.series[3]!, 0.28));
      grad.addColorStop(1, withAlpha(t.series[0]!, 0.12));
      g.fillStyle = grad;
      g.fillRect(G.x, G.top, G.w, G.bottom - G.top);
      g.strokeStyle = t.text;
      g.lineWidth = 2.5;
      g.strokeRect(G.x, G.top, G.w, G.bottom - G.top);
      // Böden
      g.strokeStyle = withAlpha(t.text, 0.35);
      g.lineWidth = 1.5;
      for (let k = 1; k < 9; k++) {
        const y = G.top + ((G.bottom - G.top) * k) / 9;
        g.beginPath();
        g.moveTo(G.x + (k % 2 ? 0 : G.w * 0.25), y);
        g.lineTo(G.x + G.w - (k % 2 ? G.w * 0.25 : 0), y);
        g.stroke();
      }
      // Ofen und Zuleitung
      const fy = G.Y(0);
      const ow = narrow ? 40 : 70;
      const ox = G.x - ow - (narrow ? 10 : 30);
      const oh = narrow ? 36 : 50;
      g.fillStyle = withAlpha(t.text, 0.08);
      g.strokeStyle = t.text;
      g.lineWidth = 2;
      g.fillRect(ox, fy - oh / 2, ow, oh);
      g.strokeRect(ox, fy - oh / 2, ow, oh);
      // Flammen
      const heat = Math.max(0, Math.min(1, (tf - 250) / 200));
      for (let i = 0; i < 3; i++) {
        const cx = ox + ow * (0.25 + i * 0.25);
        const fh = 8 + heat * 10;
        g.fillStyle = withAlpha(t.series[3]!, 0.85);
        g.beginPath();
        g.moveTo(cx - 5, fy + oh / 2 - 3);
        g.quadraticCurveTo(cx - 4, fy + oh / 2 - 3 - fh * 0.6, cx, fy + oh / 2 - 3 - fh);
        g.quadraticCurveTo(cx + 4, fy + oh / 2 - 3 - fh * 0.6, cx + 5, fy + oh / 2 - 3);
        g.fill();
      }
      text(tx('Ofen', 'Furnace'), ox + ow / 2, fy - oh / 2 - 6, { size: narrow ? 10.5 : 12, weight: 700, align: 'center' });
      text(`${tf} °C`, ox + ow / 2, fy - 4, { size: narrow ? 10.5 : 12, weight: 800, align: 'center', color: t.series[3] });
      g.strokeStyle = t.text;
      g.lineWidth = 6;
      g.beginPath();
      g.moveTo(ox + ow, fy);
      g.lineTo(G.x, fy);
      g.stroke();
      // Rohöl-Probe im Glas unter dem Ofen (Foto; sonst nur das Wort)
      const probe = ctx.images.get('probe') as (CanvasImageSource & { width: number; height: number }) | null;
      const ps = probe ? (narrow ? 30 : 38) : 0;
      if (probe && narrow) {
        // schmal: Glas links, Wort rechts daneben (unter dem Turm ist dort Platz)
        drawImageFit(g, probe, { x: ox, y: fy + oh / 2 + 4, w: ps, h: ps });
        text(tx('Rohöl', 'crude oil'), ox + ps + 4, fy + oh / 2 + 4 + ps * 0.6, { size: 10, weight: 600, color: t.muted, align: 'left' });
      } else {
        text(tx('Rohöl', 'crude oil'), probe ? ox : ox + ow / 2, fy + oh / 2 + (probe ? 18 : 14), { size: narrow ? 10 : 11.5, weight: 600, color: t.muted, align: probe ? 'left' : 'center' });
        if (probe) drawImageFit(g, probe, { x: ox + ow - ps, y: fy + oh / 2 + 4, w: ps, h: ps });
      }
      // Temperaturskala links am Turm
      for (const T of [T_TOP, 100, 200, 300, 400]) {
        if (T > tf) continue;
        const h = condenseHeight(T, tf);
        const y = G.Y(h);
        g.strokeStyle = t.muted;
        g.lineWidth = 1;
        g.beginPath();
        g.moveTo(G.x - 5, y);
        g.lineTo(G.x, y);
        g.stroke();
        if (Math.abs(y - fy) > 14) text(`${T} °C`, G.x - 8, y, { size: narrow ? 9.5 : 11, weight: 600, color: t.muted, align: 'right', base: 'middle' });
      }
      // Entnahmen rechts
      const lx = G.x + G.w;
      const labelX = lx + (narrow ? 22 : 34);
      for (const f of FRACTIONS) {
        const h = drawHeight(f.id);
        const y = f.id === 'gas' ? G.top - 14 : f.id === 'rest' ? G.bottom + 10 : G.Y(h);
        const on = f.id === sel;
        g.strokeStyle = on ? fracColor(f.id) : withAlpha(t.text, 0.6);
        g.lineWidth = on ? 6 : 4;
        g.beginPath();
        if (f.id === 'gas') {
          g.moveTo(G.x + G.w / 2, G.top);
          g.lineTo(G.x + G.w / 2, y);
          g.lineTo(labelX - 6, y);
        } else if (f.id === 'rest') {
          g.moveTo(G.x + G.w / 2, G.bottom);
          g.lineTo(G.x + G.w / 2, y);
          g.lineTo(labelX - 6, y);
        } else {
          g.moveTo(lx, y);
          g.lineTo(labelX - 6, y);
        }
        g.stroke();
        const fs = narrow ? 11 : 13;
        text(f.name[lang()], labelX, y - (narrow ? 2 : 3), { size: fitSize(f.name[lang()], fs, on ? 800 : 700, narrow ? W - labelX - 8 : 150), weight: on ? 800 : 700, color: on ? fracColor(f.id) : t.text, base: 'alphabetic' });
        const sub = `C${f.c[0]}–C${f.c[1]}${f.id === 'rest' ? '+' : ''} · ${f.bp[0] === null ? '< ' + f.bp[1] : f.bp[1] === null ? '> ' + f.bp[0] : f.bp[0] + '–' + f.bp[1]} °C`;
        text(sub, labelX, y + (narrow ? 11 : 13), { size: narrow ? 9.5 : 11, weight: 500, color: t.muted, base: 'alphabetic' });
      }
      // Moleküle
      for (const m of mols) {
        let x: number;
        let y: number;
        if (m.phase === 0 || m.out === 0) {
          x = G.x + G.w * m.x;
          y = G.Y(m.h);
        } else if (m.frac === 'gas') {
          const cx = G.x + G.w / 2;
          const yt = G.top - 14;
          const len = G.top - yt + (labelX - cx);
          const d = m.out * len;
          if (d < G.top - yt + (G.Y(1) - G.top)) {
            x = cx + (G.x + G.w * m.x - cx) * (1 - m.out * 3);
            y = G.Y(1) - d;
          } else {
            x = cx + (d - (G.top - yt));
            y = yt;
          }
        } else if (m.frac === 'rest') {
          const cx = G.x + G.w / 2;
          x = G.x + G.w * m.x + (cx - G.x - G.w * m.x) * Math.min(1, m.out * 3);
          y = G.Y(0) + Math.min(1, m.out * 3) * (G.bottom + 10 - G.Y(0));
          if (m.out > 0.33) x = cx + ((m.out - 0.33) / 0.67) * (labelX - cx);
        } else {
          const y0 = G.Y(m.target);
          const sx = G.x + G.w * m.x;
          x = sx + m.out * (labelX - 6 - sx);
          y = y0;
        }
        const len = Math.min(5, Math.max(1, Math.round(m.n / 4)));
        const c = fracColor(m.frac);
        if (m.n <= 4) {
          g.fillStyle = c;
          g.beginPath();
          g.arc(x, y, narrow ? 2.2 : 2.8, 0, Math.PI * 2);
          g.fill();
        } else zigzag(x - len * 2, y, len + 1, narrow ? 4.5 : 5.5, c, { width: narrow ? 1.6 : 2 });
      }
      drawInfo(W, H, G);
    }

    function drawInfo(W: number, H: number, G: ColGeo): void {
      const g = surface.g;
      const t = th();
      const narrow = W < 600;
      const f = fracById(p.fr);
      const r = narrow ? { x: 12, y: G.bottom + 34, w: W - 24, h: H - G.bottom - 40 } : { x: Math.max(W * 0.5, G.x + G.w + 220), y: 20, w: W - Math.max(W * 0.5, G.x + G.w + 220) - 20, h: H - 40 };
      const fs = narrow ? 12 : 13.5;
      let y = r.y + fs;
      // Foto zur Verwendung: schmale Bilder rechts neben der Überschrift, breite als Streifen darunter
      const useImg = ctx.images.get(f.id) as (CanvasImageSource & { width: number; height: number }) | null;
      const wideImg = !!useImg && useImg.width / useImg.height > 2;
      const side = useImg && (!wideImg || narrow) ? (wideImg ? 90 : narrow ? 44 : 64) : 0;
      text(f.name[lang()], r.x, y + 4, { size: fitSize(f.name[lang()], narrow ? 17 : 21, 800, r.w - side - (side ? 8 : 0)), weight: 800, color: fracColor(f.id) });
      if (useImg && side) drawImageFit(g, useImg, { x: r.x + r.w - side, y: r.y, w: side, h: wideImg ? side / (useImg.width / useImg.height) + 4 : side * 1.15 });
      y += narrow ? 22 : 30;
      if (useImg && wideImg && !narrow) {
        const sh = Math.min(54, r.w / (useImg.width / useImg.height));
        g.save();
        roundRect(g, r.x, y - 8, r.w, sh, 8);
        g.clip();
        drawImageFit(g, useImg, { x: r.x, y: y - 8, w: r.w, h: sh }, 'cover');
        g.restore();
        y += sh + 4;
      }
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

    function drawCrack(W: number, H: number): void {
      const g = surface.g;
      const t = th();
      const narrow = W < 600;
      const pad = narrow ? 14 : 24;
      const n = Math.round(p.cn);
      const k = Math.max(2, Math.min(n - 2, Math.round(p.ck)));
      const e = crackEquation(n, k);
      const fs = narrow ? 13 : 15;
      text(tx('Spaltung eines langen Moleküls', 'Splitting a long molecule'), pad, pad + fs, { size: fs + 1, weight: 800 });
      // Ausgangsstoff
      const step = Math.min(narrow ? 18 : 26, (W - 2 * pad - 20) / ((n - 1) * 0.866));
      let y = pad + fs + (narrow ? 34 : 44);
      const startX = pad + 6;
      zigzag(startX, y, n, step, t.text, { width: 2.6 });
      // Schnittstelle
      const cutX = startX + (k - 0.5) * step * 0.866;
      g.save();
      g.setLineDash([4, 4]);
      g.strokeStyle = t.series[3]!;
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(cutX, y - step * 0.7);
      g.lineTo(cutX, y + step * 0.7);
      g.stroke();
      g.restore();
      text(cf(n, 2 * n + 2), startX + (n - 1) * step * 0.866 + 8, y + 5, { size: fs, weight: 700, color: t.muted });
      y += narrow ? 38 : 52;
      text('↓  ' + tx('Hitze, Katalysator', 'heat, catalyst'), pad, y, { size: fs - 1, weight: 600, color: t.muted });
      y += narrow ? 34 : 44;
      const w1 = zigzag(startX, y, k, step, t.series[0]!, { width: 2.6 });
      const x2 = startX + w1 + step * 1.6;
      zigzag(x2, y, n - k, step, t.series[4]!, { width: 2.6, double: true });
      y += narrow ? 34 : 42;
      const eq = `${cf(n, 2 * n + 2)}  →  ${cf(e.alkane[0], e.alkane[1])}  +  ${cf(e.alkene[0], e.alkene[1])}`;
      text(eq, pad, y, { size: fitSize(eq, fs + 3, 800, W - 2 * pad), weight: 800 });
      y += narrow ? 20 : 24;
      const sub = tx(`Alkan (${fracById(landsIn(e.alkane[0], 999)).name.de}) + Alken mit Doppelbindung (entfärbt Bromwasser)`, `alkane (${fracById(landsIn(e.alkane[0], 999)).name.en.toLowerCase()}) + alkene with a double bond (decolourises bromine water)`);
      g.font = `500 ${Math.max(11, fs - 1)}px ${t.font}`;
      g.fillStyle = t.muted;
      g.textAlign = 'left';
      g.textBaseline = 'alphabetic';
      y = wrapText(sub, pad, y, W - 2 * pad, (fs - 1) * 1.35) + (narrow ? 10 : 16);
      // Angebot und Bedarf
      const supply = supplyAfterCracking(p.x);
      const chart = { x: pad, y, w: W - 2 * pad, h: H - y - pad };
      text(tx('Angebot aus Rohöl und Bedarf in %', 'Supply from crude oil and demand in %'), chart.x, chart.y + 4, { size: fs - 1, weight: 700 });
      const top = chart.y + (narrow ? 34 : 18);
      const base = chart.y + chart.h - 22;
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
        text(ctx.fmt.num(a, 0), gx + gw * 0.15 + bw / 2, Y(a) - 4, { size: narrow ? 10 : 11.5, weight: 700, align: 'center' });
        text(ctx.fmt.num(f.demand, 0), gx + gw * 0.15 + bw * 1.5 + 3, Y(f.demand) - 4, { size: narrow ? 10 : 11.5, weight: 500, color: t.muted, align: 'center' });
        const nm = f.name[lang()].split(' ')[0]!;
        text(nm, gx + gw / 2, base + 15, { size: fitSize(nm, narrow ? 10 : 12, 600, gw - 4), weight: 600, align: 'center' });
      });
      text(tx('farbig: Angebot · gestrichelt: Bedarf (Beispielwerte)', 'coloured: supply · dashed: demand (example values)'), chart.x + chart.w, chart.y + (narrow ? 18 : 4), { size: narrow ? 9.5 : 11, weight: 500, color: t.muted, align: 'right' });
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
      g.font = `600 ${Math.max(11, fs)}px ${t.font}`;
      g.fillStyle = t.text;
      y = wrapText(task.text[lang()], pad, y, maxW, fs * 1.35) + 4;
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
        const m = mode();
        if (m === 'ueben') return drawQuiz(W, H);
        if (m === 'cracken') return drawCrack(W, H);
        drawColumn(W, H);
      },
      destroy: () => surface.destroy(),
    };
  },
});
