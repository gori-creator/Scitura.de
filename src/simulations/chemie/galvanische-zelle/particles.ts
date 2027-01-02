/**
 * Teilchenansichten:
 * - „Teilchen“: Ausschnitt der geschlossenen Zelle. Elektronen wandern nur im
 *   Draht, Ionen nur in Lösung und Salzbrücke; Zähler für jede Stelle.
 * - „Doppelschicht“: zwei einzelne Halbzellen ohne Verbindung, Gleichgewicht
 *   Me ⇌ Me^z+ + z e⁻ an der Oberfläche, Ladungstrennung als Modell.
 *
 * Die Bewegung ist eine Zeitlupe (Modell): Jeder Schritt ist ein Ereignis zu
 * einem festen Zeitpunkt, die Lage folgt aus der Zeit (reproduzierbar für
 * Bildtests, kein Zufall zur Laufzeit).
 */
import { drawArrowHead, mixColor, roundRect, subText, withAlpha } from '../../../sim-core';
import { drawAtom, drawIon, POLYATOMIC_ION_SHAPES, type AtomColors, type ChemTheme } from '../../../sim-core/chem';
import type { Lang } from './util';
import { wrapLines } from './panels';
import type { HalfCellOption, Side } from './model';
import { speciesText } from './model';
import { infoCard, metalColor, pill, roleColors, solutionColor } from './util';

type Theme = ChemTheme;

/** Pseudozufall aus einer Zahl (für feste Startlagen). */
function hash(n: number): number {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

const smooth = (p: number) => p * p * (3 - 2 * p);

/** Ladung eines Teilchens aus der Quelle („Zn^2+“ → 2, „Cl-“ → −1). */
function chargeOf(src: string): number {
  const m = /\^?(\d*)([+-])$/.exec(src);
  if (!m) return 0;
  const n = m[1] ? Number(m[1]) : 1;
  return m[2] === '+' ? n : -n;
}

/** Element des Teilchens für die Farbe („Zn^2+“ → „Zn“, „Cl-“ → „Cl“). */
function elementOf(src: string): string {
  const m = /^([A-Z][a-z]?)/.exec(src);
  return m ? m[1]! : 'X';
}

interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface ParticleViewOptions extends Box {
  theme: Theme;
  colors: AtomColors;
  lang: Lang;
  left: HalfCellOption;
  right: HalfCellOption;
  cathode: Side | null;
  /** Elektronen je Formelumsatz an Anode und Kathode (aus den Halbgleichungen). */
  zAnode: number;
  zCathode: number;
  /** Zeit der Animation in s (Zeitlupe). */
  time: number;
  /** Fließt Strom? (Salzbrücke, Verbraucher, Spannung) */
  flowing: boolean;
  bridge: boolean;
  /** Hinweistext, warum nichts fließt (oder null). */
  stopReason: string | null;
  showCounters: boolean;
  /** Rollen an den Zellen beschriften (Anode/Kathode). */
  showRoles: boolean;
}

/** Zeitabstand zweier Ereignisse und Dauer eines Ereignisses (s). */
const PERIOD = 1.1;
const DURATION = 3.6;

/** Zählerstände bis zur Zeit `time` (für Anzeige und Tests). */
export function particleCounts(time: number, zAnode: number, flowing: boolean): { events: number; electrons: number; cations: number; anions: number } {
  if (!flowing || time <= 0) return { events: 0, electrons: 0, cations: 0, anions: 0 };
  const events = Math.max(0, Math.floor((time - DURATION) / PERIOD) + 1);
  const electrons = events * zAnode;
  // je Elektron wandert etwa ½ K⁺ zur Kathode und ½ NO₃⁻ zur Anode
  return { events, electrons, cations: Math.floor(electrons / 2), anions: Math.ceil(electrons / 2) };
}

function drawSlab(g: CanvasRenderingContext2D, t: Theme, colors: AtomColors, metal: string, r: Box, rows: number, cols: number, atomR: number, missing: (row: number, col: number) => number): void {
  // Grund des Metalls
  g.save();
  g.fillStyle = withAlpha(metalColor(metal, t), 0.25);
  roundRect(g, r.x, r.y, r.w, r.h, 6);
  g.fill();
  g.restore();
  const dx = r.w / cols;
  const dy = r.h / rows;
  for (let i = 0; i < rows; i++) {
    for (let j = 0; j < cols; j++) {
      const alpha = 1 - missing(i, j);
      if (alpha <= 0.02) continue;
      drawAtom(g, {
        symbol: metal,
        x: r.x + dx * (j + 0.5),
        y: r.y + dy * (i + 0.5),
        radius: atomR,
        scale: 1,
        colors,
        theme: t,
        label: atomR >= 9,
        shadow: false,
        alpha,
      });
    }
  }
}

function electronDot(g: CanvasRenderingContext2D, t: Theme, x: number, y: number, r = 4.5): void {
  const c = roleColors(t).electron;
  g.save();
  g.fillStyle = c;
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = t.dark ? t.bg : '#ffffff';
  g.lineWidth = 1.4;
  g.beginPath();
  g.moveTo(x - r * 0.5, y);
  g.lineTo(x + r * 0.5, y);
  g.stroke();
  g.restore();
}

function ionBall(g: CanvasRenderingContext2D, o: { t: Theme; colors: AtomColors; src: string; x: number; y: number; r: number; alpha?: number }): void {
  // Ion im Kernstil: Kugel(gruppe) mit Symbol und Ladungsabzeichen (keine eigene Ladungsbeschriftung mehr)
  const body = o.src.split('^')[0]!.replace(/[+-]$/, '');
  // Ladung: nach „^“ (Zn^2+) oder einzelnes Vorzeichen am Ende (K+, NO3-); die 3 in „NO3-“ gehört zur Formel
  const cm = /\^(\d*)([+-])$/.exec(o.src) ?? /()([+-])$/.exec(o.src);
  const charge = cm ? (cm[2] === '+' ? 1 : -1) * (cm[1] ? Number(cm[1]) : 1) : 0;
  if (charge !== 0 && (POLYATOMIC_ION_SHAPES[body] || /^[A-Z][a-z]?$/.test(body))) {
    // Mehratomige Ionen bekommen etwas mehr Raum, damit die Kugelgruppe lesbar bleibt
    const poly = !!POLYATOMIC_ION_SHAPES[body];
    const r = poly ? o.r * 1.3 : o.r;
    drawIon(g, { ion: body, charge, x: o.x, y: o.y, radius: r, colors: o.colors, theme: o.t, label: poly ? r >= 15 : r >= 9, alpha: o.alpha });
    return;
  }
  drawAtom(g, { symbol: elementOf(o.src), charge: chargeOf(o.src), x: o.x, y: o.y, radius: o.r, scale: 1, colors: o.colors, theme: o.t, label: false, shadow: false, alpha: o.alpha });
  subText(g, speciesText(o.src), o.x, o.y + 0.5, { size: Math.max(9, o.r * 0.78), family: o.t.font, weight: 700, color: o.t.text, halo: withAlpha(o.t.bg, 0.8), haloWidth: 2.5, baseline: 'middle' });
}

/** Ansicht „Teilchen“: Ausschnitt der Zelle mit Ladungsträgern. */
export function drawParticleView(g: CanvasRenderingContext2D, o: ParticleViewOptions): void {
  const t = o.theme;
  const rc = roleColors(t);
  const de = o.lang === 'de';
  const pad = 10;
  const wireY = o.y + Math.max(34, o.h * 0.12);
  const top = wireY + 26;
  // Hinweis (warum nichts passiert) bekommt einen eigenen Streifen unter den Becken, sonst läge er auf den Teilchen
  const noteW = Math.min(o.w * 0.92, 460);
  const noteLines = o.stopReason ? wrapLines(g, o.stopReason, noteW - 24, `600 13px ${t.font}`) : [];
  const noteH = noteLines.length ? noteLines.length * 18 + 16 : 0;
  const counterH = o.showCounters ? Math.max(56, o.h * 0.17) : 14;
  const bottom = o.y + o.h - counterH - (noteH ? noteH + 6 : 0);
  const gap = Math.max(40, o.w * 0.1);
  const boxW = (o.w - 2 * pad - gap) / 2;
  const boxes: Record<Side, Box> = {
    left: { x: o.x + pad, y: top, w: boxW, h: bottom - top },
    right: { x: o.x + pad + boxW + gap, y: top, w: boxW, h: bottom - top },
  };
  const slabW = Math.max(34, boxW * 0.22);
  const slab: Record<Side, Box> = {
    left: { x: boxes.left.x, y: top - 14, w: slabW, h: (bottom - top) * 0.86 + 14 },
    right: { x: boxes.right.x + boxW - slabW, y: top - 14, w: slabW, h: (bottom - top) * 0.86 + 14 },
  };
  const rows = 7;
  const cols = 3;
  const atomR = Math.min(slabW / cols, slab.left.h / rows) * 0.42;

  // Lösungen
  for (const side of ['left', 'right'] as const) {
    const b = boxes[side];
    const opt = side === 'left' ? o.left : o.right;
    g.save();
    g.fillStyle = withAlpha(solutionColor(opt.tint, 0.8, t), 0.6);
    roundRect(g, b.x, b.y, b.w, b.h, 10);
    g.fill();
    g.strokeStyle = withAlpha(t.axis, 0.4);
    g.lineWidth = 1;
    g.stroke();
    g.restore();
  }

  // Salzbrücke (waagerecht, schematisch)
  const brY = bottom - (bottom - top) * 0.28;
  const brH = Math.max(18, (bottom - top) * 0.12);
  const brX1 = boxes.left.x + boxW - 30;
  const brX2 = boxes.right.x + 30;
  if (o.bridge) {
    g.save();
    g.fillStyle = withAlpha(mixColor(t.series[3]!, t.bg, 0.6), 0.75);
    roundRect(g, brX1, brY - brH / 2, brX2 - brX1, brH, brH / 2);
    g.fill();
    g.strokeStyle = withAlpha(t.axis, 0.5);
    g.stroke();
    g.restore();
    subText(g, de ? 'Salzbrücke (KNO₃)' : 'salt bridge (KNO₃)', (brX1 + brX2) / 2, brY + brH / 2 + 12, { size: 11, family: t.font, weight: 600, color: t.muted, halo: t.bg, haloWidth: 3 });
  }

  // Draht oben mit Verbraucher
  const lx = slab.left.x + slab.left.w / 2;
  const rx = slab.right.x + slab.right.w / 2;
  g.save();
  g.strokeStyle = t.text;
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(lx, slab.left.y);
  g.lineTo(lx, wireY);
  g.lineTo(rx, wireY);
  g.lineTo(rx, slab.right.y);
  g.stroke();
  const mx = (lx + rx) / 2;
  g.fillStyle = t.dark ? mixColor(t.bg, '#ffffff', 0.1) : '#ffffff';
  roundRect(g, mx - 34, wireY - 13, 68, 26, 6);
  g.fill();
  g.strokeStyle = t.text;
  g.lineWidth = 1.5;
  g.stroke();
  g.restore();
  subText(g, de ? 'Verbraucher' : 'load', mx, wireY + 0.5, { size: 11, family: t.font, weight: 600, color: t.text, baseline: 'middle' });

  const anode: Side | null = o.cathode ? (o.cathode === 'right' ? 'left' : 'right') : null;
  const tNow = o.flowing ? o.time : 0;
  const k0 = Math.floor((tNow - DURATION) / PERIOD);
  const k1 = Math.floor(tNow / PERIOD);

  // Metallgitter; an der Anode fehlen Atome, die gerade gegangen sind
  for (const side of ['left', 'right'] as const) {
    const opt = side === 'left' ? o.left : o.right;
    const metal = opt.electrode;
    const s = slab[side];
    const surfaceCol = side === 'left' ? cols - 1 : 0;
    drawSlab(g, t, o.colors, metal, s, rows, cols, atomR, (i, j) => {
      if (!o.flowing || side !== anode || j !== surfaceCol || !opt.metal) return 0;
      // Platz i wird beim Ereignis k mit k mod rows = i frei und füllt sich (Nachrücken) nach DURATION wieder
      for (let k = Math.max(0, k0); k <= k1; k++) {
        if (((k % rows) + rows) % rows !== i) continue;
        const p = (tNow - k * PERIOD) / DURATION;
        if (p >= 0 && p < 1) return p < 0.8 ? 1 : 1 - (p - 0.8) / 0.2;
      }
      return 0;
    });
  }

  // Zuschauer-Ionen (Sulfat o. Ä.) in beiden Lösungen, langsam treibend
  for (const side of ['left', 'right'] as const) {
    const b = boxes[side];
    const inner = side === 'left' ? { x: b.x + slabW + 14, w: b.w - slabW - 24 } : { x: b.x + 10, w: b.w - slabW - 24 };
    for (let i = 0; i < 4; i++) {
      const hx = hash(i + (side === 'left' ? 10 : 30));
      const hy = hash(i + (side === 'left' ? 50 : 70));
      const x = inner.x + inner.w * (0.1 + 0.8 * ((hx + 0.03 * Math.sin(o.time * 0.7 + i)) % 1));
      const y = b.y + 18 + (b.h - 36) * (0.1 + 0.6 * hy) + 4 * Math.cos(o.time * 0.9 + i * 2);
      ionBall(g, { t, colors: o.colors, src: 'SO4^2-', x, y, r: atomR * 0.9, alpha: 0.55 });
    }
  }

  if (anode && o.cathode) {
    const an = anode === 'left' ? o.left : o.right;
    const ca = o.cathode === 'left' ? o.left : o.right;
    const sA = slab[anode];
    const sC = slab[o.cathode];
    const bA = boxes[anode];
    const bC = boxes[o.cathode];
    // Teilchen der Halbgleichungen (Oxidation: links Red → rechts Ox)
    const anodeFrom = an.metal ?? an.gas ?? an.ions[an.ions.length - 1]!;
    const anodeTo = an.metal ? an.ions[0]! : an.gas ? an.ions[0]! : an.ions[0]!;
    const cathFrom = ca.metal ? ca.ions[0]! : ca.gas ? ca.gas : ca.ions[0]!;
    const cathTo = ca.metal ?? (ca.gas ? ca.ions[0]! : ca.ions[ca.ions.length - 1]!);
    const surfA = anode === 'left' ? sA.x + sA.w : sA.x;
    const surfC = o.cathode === 'left' ? sC.x + sC.w : sC.x;
    const dirA = anode === 'left' ? 1 : -1;
    const dirC = o.cathode === 'left' ? 1 : -1;
    const dy = sA.h / rows;
    for (let k = Math.max(0, k0); k <= k1; k++) {
      const p = (tNow - k * PERIOD) / DURATION;
      if (p < 0 || p > 1) continue;
      const row = ((k % rows) + rows) % rows;
      const y0 = sA.y + dy * (row + 0.5);
      // Anode: Teilchen verlässt die Oberfläche (Metall) bzw. kommt und geht (Pt)
      const targetX = surfA + dirA * (bA.w - slabW) * (0.35 + 0.4 * hash(k));
      const targetY = bA.y + 20 + (bA.h - 40) * hash(k + 0.5);
      if (an.metal) {
        const q = smooth(Math.min(1, p / 0.8));
        ionBall(g, { t, colors: o.colors, src: anodeTo, x: surfA - dirA * atomR + (targetX - surfA + dirA * atomR) * q, y: y0 + (targetY - y0) * q, r: atomR, alpha: Math.min(1, p * 4) });
      } else {
        const q = p < 0.5 ? smooth(p / 0.5) : smooth((p - 0.5) / 0.5);
        const x = p < 0.5 ? targetX + (surfA + dirA * atomR - targetX) * q : surfA + dirA * atomR + (targetX - surfA - dirA * atomR) * q;
        ionBall(g, { t, colors: o.colors, src: p < 0.5 ? anodeFrom : anodeTo, x, y: p < 0.5 ? targetY + (y0 - targetY) * q : y0 + (targetY - y0) * q, r: atomR });
      }
      // Kathode: Teilchen kommt aus der Lösung an die Oberfläche
      const yC = sC.y + dy * (((k * 3) % rows) + 0.5);
      const startX = surfC + dirC * (bC.w - slabW) * (0.4 + 0.4 * hash(k + 7));
      const startY = bC.y + 20 + (bC.h - 40) * hash(k + 9);
      const qc = smooth(Math.min(1, p / 0.75));
      const xC = startX + (surfC + dirC * atomR - startX) * qc;
      const yCC = startY + (yC - startY) * qc;
      if (p < 0.75) ionBall(g, { t, colors: o.colors, src: cathFrom, x: xC, y: yCC, r: atomR });
      else if (ca.metal) drawAtom(g, { symbol: ca.metal, x: xC, y: yCC, radius: atomR, scale: 1, colors: o.colors, theme: t, label: atomR >= 9, shadow: false, alpha: 1 - (p - 0.75) / 0.25 });
      else ionBall(g, { t, colors: o.colors, src: cathTo, x: xC + dirC * (p - 0.75) * 60, y: yCC, r: atomR });
      // Elektronen: aus der Anode durch den Draht zur Kathode
      const z = Math.max(1, o.zAnode);
      for (let e = 0; e < z; e++) {
        const pe = Math.min(1, Math.max(0, (p - 0.05 - e * 0.08) / 0.85));
        if (pe <= 0 || pe >= 1) continue;
        const ax = sA.x + sA.w / 2;
        const cx = sC.x + sC.w / 2;
        const path = [
          { x: ax, y: y0 },
          { x: ax, y: wireY },
          { x: cx, y: wireY },
          { x: cx, y: yC },
        ];
        const lens = [Math.abs(wireY - y0), Math.abs(cx - ax), Math.abs(yC - wireY)];
        const total = lens[0]! + lens[1]! + lens[2]!;
        let d = pe * total;
        let seg = 0;
        while (seg < 2 && d > lens[seg]!) d -= lens[seg++]!;
        const a = path[seg]!;
        const b = path[seg + 1]!;
        const f = lens[seg]! > 0 ? d / lens[seg]! : 0;
        electronDot(g, t, a.x + (b.x - a.x) * f + (e - (z - 1) / 2) * 7 * (seg === 1 ? 0 : 1), a.y + (b.y - a.y) * f + (e - (z - 1) / 2) * 7 * (seg === 1 ? 1 : 0));
      }
      // Ionen in der Salzbrücke: K⁺ zur Kathode, NO₃⁻ zur Anode
      if (o.bridge) {
        const toRight = o.cathode === 'right';
        const xk = toRight ? brX1 + (brX2 - brX1) * p : brX2 - (brX2 - brX1) * p;
        const xn = toRight ? brX2 - (brX2 - brX1) * p : brX1 + (brX2 - brX1) * p;
        ionBall(g, { t, colors: o.colors, src: 'K+', x: xk, y: brY - brH * 0.12, r: Math.min(brH * 0.42, atomR * 0.8) });
        ionBall(g, { t, colors: o.colors, src: 'NO3-', x: xn, y: brY + brH * 0.12, r: Math.min(brH * 0.42, atomR * 0.8) });
      }
    }
    // Richtungspfeil der Elektronen im Draht
    if (o.flowing) {
      const ax = sA.x + sA.w / 2;
      const cx = sC.x + sC.w / 2;
      const midA = ax + (cx - ax) * 0.25;
      drawArrowHead(g, midA, wireY - 14, cx > ax ? 0 : Math.PI, 10, rc.electron);
      subText(g, de ? 'Elektronen' : 'electrons', midA, wireY - 28, { size: 11, family: t.font, weight: 700, color: rc.electron, halo: t.bg, haloWidth: 3 });
    }
    // Rollen
    if (o.showRoles) {
      pill(g, t, de ? 'Anode (−): Oxidation' : 'Anode (−): oxidation', bA.x + bA.w / 2, bA.y + bA.h - 12, rc.ox, 11);
      pill(g, t, de ? 'Kathode (+): Reduktion' : 'Cathode (+): reduction', bC.x + bC.w / 2, bC.y + bC.h - 12, rc.red, 11);
    }
  }

  if (noteH) {
    const y = bottom + 8;
    infoCard(g, t, { x: o.x + (o.w - noteW) / 2, y, w: noteW, h: noteH }, t.series[3]);
    noteLines.forEach((line, i) => subText(g, line, o.x + o.w / 2, y + 8 + 18 * (i + 0.5), { size: 13, family: t.font, weight: 600, color: t.text, baseline: 'middle' }));
  }

  // Zähler
  if (o.showCounters) {
    const c = particleCounts(o.time, o.zAnode, o.flowing && !!o.cathode);
    const y = o.y + o.h - Math.max(24, o.h * 0.07);
    const cw = o.w / 3;
    // schmal kurze Überschriften, sonst liefen sie ineinander
    g.font = `500 11px ${t.font}`;
    const fit = (long: string, short: string) => (g.measureText(long).width <= cw - 8 ? long : short);
    const items: [string, string][] = [
      [fit(de ? 'durch den Draht' : 'through the wire', de ? 'Draht' : 'wire'), `${c.electrons} e⁻`],
      [fit(de ? 'durch die Salzbrücke' : 'through the salt bridge', de ? 'Salzbrücke' : 'salt bridge'), o.bridge ? `${c.cations} K⁺ · ${c.anions} NO₃⁻` : '0'],
      [fit(de ? 'Elektronen in Lösung/Brücke' : 'electrons in solution/bridge', de ? 'e⁻ in Lösung' : 'e⁻ in solution'), '0'],
    ];
    items.forEach(([label, value], i) => {
      const x = o.x + cw * (i + 0.5);
      subText(g, label, x, y - 10, { size: 11, family: t.font, weight: 500, color: t.muted });
      subText(g, value, x, y + 8, { size: 14, family: t.font, weight: 700, color: i === 2 ? t.series[1]! : t.text });
    });
  }
}

/* ------------------------------------------------------------------ */
/* Doppelschicht                                                       */
/* ------------------------------------------------------------------ */

/** Zahl der Ionen in der Doppelschicht (Modell): je unedler, desto mehr. */
export function layerIons(E0: number): number {
  return Math.max(1, Math.min(9, Math.round(5 - 2.2 * E0)));
}

export interface DoubleLayerOptions extends Box {
  theme: Theme;
  colors: AtomColors;
  lang: Lang;
  left: HalfCellOption;
  right: HalfCellOption;
  /** Elektrodenpotenziale (V) für das Potenzialbild. */
  eLeft: number;
  eRight: number;
  time: number;
  showValues: boolean;
  fmtV: (v: number) => string;
}

function drawLayerHalf(g: CanvasRenderingContext2D, o: DoubleLayerOptions, opt: HalfCellOption, r: Box): void {
  const t = o.theme;
  const de = o.lang === 'de';
  // Lösung
  g.save();
  g.fillStyle = withAlpha(solutionColor(opt.tint, 0.8, t), 0.55);
  roundRect(g, r.x, r.y, r.w, r.h, 10);
  g.fill();
  g.strokeStyle = withAlpha(t.axis, 0.4);
  g.stroke();
  g.restore();
  const slabW = Math.max(36, r.w * 0.3);
  const rows = 7;
  const cols = 3;
  const s = { x: r.x, y: r.y, w: slabW, h: r.h };
  const atomR = Math.min(slabW / cols, r.h / rows) * 0.42;
  drawSlab(g, t, o.colors, opt.electrode, s, rows, cols, atomR, () => 0);
  const n = opt.metal ? layerIons(opt.cell.E0) : 3;
  const dy = r.h / rows;
  const ion = opt.ions[0]!;
  const z = opt.cell.z;
  // Elektronen im Metall nahe der Oberfläche (je Ion z Elektronen)
  for (let i = 0; i < n; i++) {
    const row = (i * 3) % rows;
    for (let e = 0; e < Math.min(z, 3); e++) electronDot(g, t, s.x + s.w - 7, s.y + dy * (row + 0.5) + (e - (Math.min(z, 3) - 1) / 2) * 9, 3.8);
  }
  // Ionen der Doppelschicht vor der Oberfläche; eines springt immer ab und kehrt zurück
  for (let i = 0; i < n; i++) {
    const row = (i * 3) % rows;
    const phase = (o.time * 0.35 + i * 0.37) % 1;
    const away = i === 0 ? Math.sin(phase * Math.PI) * r.w * 0.25 : 0;
    ionBall(g, { t, colors: o.colors, src: ion, x: s.x + s.w + atomR * 1.25 + away, y: s.y + dy * (row + 0.5), r: atomR * 0.9 });
  }
  // weitere Ionen in der Lösung
  for (let i = 0; i < 3; i++) {
    const x = s.x + s.w + r.w * (0.45 + 0.15 * i) - slabW * 0.3;
    const y = r.y + r.h * (0.2 + 0.28 * i) + 5 * Math.sin(o.time + i);
    ionBall(g, { t, colors: o.colors, src: opt.ions[i % opt.ions.length]!, x, y, r: atomR * 0.85, alpha: 0.7 });
  }
  // Gleichgewicht als Text
  const eq = opt.metal ? `${opt.metal} ⇌ ${speciesText(ion)} + ${z} e⁻` : `${speciesText(opt.ions[opt.ions.length - 1]!)} ⇌ ${speciesText(opt.ions[0]!)} + ${z} e⁻`;
  subText(g, eq, r.x + r.w / 2, r.y - 12, { size: 13, family: t.font, weight: 700, color: t.text, halo: t.bg, haloWidth: 3 });
  const capLong = de ? `${n} Ionen in der Doppelschicht (Modell)` : `${n} ions in the double layer (model)`;
  g.font = `500 11px ${t.font}`;
  const cap = g.measureText(capLong).width <= r.w + 8 ? capLong : de ? `${n} Ionen (Modell)` : `${n} ions (model)`;
  subText(g, cap, r.x + r.w / 2, r.y + r.h + 14, { size: 11, family: t.font, weight: 500, color: t.muted });
}

/** Ansicht „Doppelschicht“. */
export function drawDoubleLayerView(g: CanvasRenderingContext2D, o: DoubleLayerOptions): void {
  const t = o.theme;
  const de = o.lang === 'de';
  const narrow = o.w < 560;
  const barW = narrow ? 0 : Math.min(150, o.w * 0.2);
  const pad = 12;
  const areaW = o.w - barW - pad * 3;
  const halfW = (areaW - pad) / 2;
  const top = o.y + 36;
  const h = narrow ? o.h * 0.56 : o.h - 80;
  drawLayerHalf(g, o, o.left, { x: o.x + pad, y: top, w: halfW, h });
  drawLayerHalf(g, o, o.right, { x: o.x + pad * 2 + halfW, y: top, w: halfW, h });

  // Potenzialbild (qualitativ): je negativer, desto mehr Elektronen
  const bx = narrow ? o.x + pad : o.x + o.w - barW - pad;
  const by = narrow ? top + h + 34 : top;
  const bw = narrow ? o.w - 2 * pad : barW;
  const bh = narrow ? o.y + o.h - by - 8 : h;
  infoCard(g, t, { x: bx, y: by, w: bw, h: bh });
  const title = de ? 'Elektrodenpotenzial' : 'Electrode potential';
  subText(g, title, bx + bw / 2, by + 16, { size: 12, family: t.font, weight: 700, color: t.text });
  const lo = Math.min(o.eLeft, o.eRight, -0.2) - 0.2;
  const hi = Math.max(o.eLeft, o.eRight, 0.2) + 0.2;
  const yOf = (e: number) => by + 34 + (bh - 60) * (1 - (e - lo) / (hi - lo));
  const axisX = bx + bw * 0.25;
  g.save();
  g.strokeStyle = t.axis;
  g.lineWidth = 1.5;
  g.beginPath();
  g.moveTo(axisX, by + 30);
  g.lineTo(axisX, by + bh - 22);
  g.stroke();
  drawArrowHead(g, axisX, by + 28, -Math.PI / 2, 8, t.axis);
  g.restore();
  subText(g, '+', axisX - 10, by + 36, { size: 12, family: t.font, weight: 700, color: t.muted });
  subText(g, '−', axisX - 10, by + bh - 26, { size: 12, family: t.font, weight: 700, color: t.muted });
  for (const [opt, e] of [
    [o.left, o.eLeft],
    [o.right, o.eRight],
  ] as const) {
    const y = yOf(e);
    g.save();
    g.strokeStyle = metalColor(opt.electrode, t);
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(axisX - 6, y);
    g.lineTo(axisX + bw * 0.25, y);
    g.stroke();
    g.restore();
    const label = (opt.metal ?? speciesText(opt.ions[0]!)) + (o.showValues ? `  ${o.fmtV(e)}` : '');
    subText(g, label, axisX + bw * 0.3, y, { size: 12, family: t.font, weight: 700, color: t.text, align: 'left', baseline: 'middle' });
  }
  // Pfeil ΔE
  const y1 = yOf(o.eLeft);
  const y2 = yOf(o.eRight);
  if (Math.abs(y1 - y2) > 14) {
    const x = axisX + bw * 0.14;
    g.save();
    g.strokeStyle = t.series[3]!;
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(x, y1);
    g.lineTo(x, y2);
    g.stroke();
    g.restore();
    drawArrowHead(g, x, y2, y2 > y1 ? Math.PI / 2 : -Math.PI / 2, 7, t.series[3]!);
    drawArrowHead(g, x, y1, y1 > y2 ? Math.PI / 2 : -Math.PI / 2, 7, t.series[3]!);
  }
  const note = de ? 'Messbar ist nur der Unterschied.' : 'Only the difference can be measured.';
  // passt der Satz nicht in die Kartenbreite, zweizeilig (vorher rechts abgeschnitten)
  g.font = `600 11px ${t.font}`;
  const noteStyle = { size: 10.5, family: t.font, weight: 600, color: t.series[3]!, halo: t.bg, haloWidth: 2 };
  if (g.measureText(note).width <= bw - 8) subText(g, note, bx + bw / 2, by + bh - 8, noteStyle);
  else {
    const words = note.split(' ');
    const half = Math.ceil(words.length / 2);
    subText(g, words.slice(0, half).join(' '), bx + bw / 2, by + bh - 22, noteStyle);
    subText(g, words.slice(half).join(' '), bx + bw / 2, by + bh - 8, noteStyle);
  }
}
