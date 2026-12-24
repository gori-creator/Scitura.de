/**
 * Ansicht „Stoß“: zwei Moleküle fliegen aufeinander zu. Passt die Ausrichtung
 * und reicht die Energie, entsteht das Produkt; sonst prallen sie ab. Darunter
 * das Energiediagramm mit einer Kugel, die so weit hinaufrollt, wie die Energie
 * reicht, und rechts Zähler und Erklärung.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { atomColor, drawSphere } from '../../../sim-core/chem';
import { card, cardTitle, clipTo, equationText, label, loc, measure, paragraph, table, wrap, type View } from './common';
import { climbFraction, collisionFractionAbove, collisionVerdict, effectiveCollision, meanRelativeSpeed, relativeSpeed, type CollisionReaction, type Orientation } from './model';
import { ballPosition, drawProfile } from './scene-energy';

export interface CollisionView {
  rx: CollisionReaction;
  e: number;
  o: Orientation;
  /** Ablauf 0…1, null = noch kein Stoß */
  phase: number | null;
  T: number;
  tries: number;
  hits: number;
  numbers: boolean;
  simple: boolean;
}

/** Atom im Molekül: Element und Lage (Einheit: Bindungslänge) */
interface Atom {
  el: string;
  x: number;
  y: number;
  /** wechselt zum Partner (wird übertragen) */
  moves?: boolean;
}

/**
 * Lage der Atome. Molekül A steht links und zeigt mit dem reaktiven Ende nach
 * rechts (+x), Molekül B steht rechts und zeigt nach links (−x).
 */
function molecules(id: CollisionReaction['id']): { a: Atom[]; b: Atom[] } {
  if (id === 'no2co')
    return {
      a: [
        { el: 'N', x: 0, y: 0 },
        { el: 'O', x: 0.9, y: 0, moves: true },
        { el: 'O', x: -0.35, y: 0.83 },
      ],
      b: [
        { el: 'C', x: -0.55, y: 0 },
        { el: 'O', x: 0.55, y: 0 },
      ],
    };
  if (id === 'o3no')
    return {
      a: [
        { el: 'O', x: 0, y: 0 },
        { el: 'O', x: 0.9, y: 0, moves: true },
        { el: 'O', x: -0.41, y: 0.8 },
      ],
      b: [
        { el: 'N', x: -0.55, y: 0 },
        { el: 'O', x: 0.55, y: 0 },
      ],
    };
  return {
    a: [
      { el: 'H', x: 0, y: -0.38 },
      { el: 'H', x: 0, y: 0.38 },
    ],
    b: [
      { el: 'I', x: 0, y: -0.8 },
      { el: 'I', x: 0, y: 0.8 },
    ],
  };
}

const RADIUS: Record<string, number> = { H: 0.3, C: 0.42, N: 0.42, O: 0.4, I: 0.62 };

/** Drehung der Moleküle je Ausrichtung (A und B) */
function rotation(id: CollisionReaction['id'], o: Orientation): { a: number; b: number } {
  if (o === 'gut') return { a: 0, b: 0 };
  if (id === 'h2i2') return o === 'ende' ? { a: Math.PI / 2, b: Math.PI / 2 } : { a: Math.PI / 2, b: 0 };
  return o === 'ende' ? { a: Math.PI, b: Math.PI } : { a: Math.PI / 2, b: 0 };
}

export function drawCollision(v: View, r: Rect, s: CollisionView): void {
  const pad = 12;
  // Nebeneinander nur bei breiter Fläche (Seitenverhältnis), sonst gestapelt
  const narrow = r.w < 520 || r.w / r.h < 1.1;
  const sideW = narrow ? r.w - 2 * pad : Math.round((r.w - 3 * pad) * 0.36);
  const mainW = narrow ? r.w - 2 * pad : r.w - sideW - 3 * pad;
  let stageH = narrow ? Math.round(r.h * 0.2) : Math.round((r.h - 3 * pad) * 0.5);
  let energyH = narrow ? Math.round(r.h * 0.28) : r.h - stageH - 3 * pad;
  if (narrow) {
    // Handy: Seitenkarte bekommt so viel Höhe, wie ihr Text braucht (erst Energie-, dann Stoßkarte kleiner) – kein Satz entfällt
    const need = sideNeed(v, sideW, s);
    let short = need - (r.h - stageH - energyH - 4 * pad);
    const e = Math.min(Math.max(0, short), energyH - Math.round(r.h * 0.26));
    energyH -= e;
    short -= e;
    if (short > 0) stageH -= Math.min(short, stageH - Math.round(r.h * 0.17));
  }
  const stage: Rect = { x: pad, y: pad, w: mainW, h: stageH };
  const energy: Rect = { x: pad, y: stage.y + stage.h + pad, w: mainW, h: energyH };
  const side: Rect = narrow ? { x: pad, y: energy.y + energy.h + pad, w: sideW, h: r.h - energy.y - energy.h - 2 * pad } : { x: pad + mainW + pad, y: pad, w: sideW, h: r.h - 2 * pad };
  clipTo(v, stage, () => drawStage(v, stage, s));
  clipTo(v, energy, () => drawEnergyCard(v, energy, s));
  clipTo(v, side, () => drawSide(v, side, s, narrow));
}

/* ---------------- Stoß ---------------- */

function drawStage(v: View, r: Rect, s: CollisionView): void {
  const g = v.g;
  card(v, r, v.th.series[1]);
  const y0 = cardTitle(v, r, equationText(s.rx.equation.replace(/\((s|g|l)\)/g, '')), v.th.series[1]);
  const area: Rect = { x: r.x + 12, y: y0, w: r.w - 24, h: r.y + r.h - y0 - 10 };
  const p = s.phase ?? 0;
  // Zeile(n) für Hinweis bzw. Ergebnis unten freihalten
  const note = s.phase === null ? v.tr('fireHint') : p >= 0.55 ? v.tr(`v_${collisionVerdict(s.rx, s.e, s.o)}`) : '';
  const noteLines = note ? Math.max(1, wrap(v, note, area.w, 13, 700).length) : 1;
  const molH = area.h - noteLines * 17;
  const unit = Math.min(molH / 3.4, area.w / 11, 34);
  const cy = area.y + molH / 2 + 4;
  const cx = area.x + area.w / 2;
  const eff = effectiveCollision(s.rx, s.e, s.o);
  const mol = molecules(s.rx.id);
  const rot = rotation(s.rx.id, s.o);
  // Abstand der Molekülmitten (in Einheiten): weit → Kontakt → (zurück oder Produkte auseinander)
  const contact = s.rx.id === 'h2i2' ? 1.1 : 2.25;
  const far = Math.min(area.w / unit / 2 - 1.2, 4.6);
  let d: number;
  if (s.phase === null) d = far;
  else if (p < 0.45) d = far - (far - contact) * (p / 0.45);
  else if (p < 0.55) d = contact;
  else d = eff && s.rx.id === 'h2i2' ? contact : contact + (far - contact) * ((p - 0.55) / 0.45);
  const transfer = eff && s.phase !== null ? Math.max(0, Math.min(1, (p - 0.45) / 0.1)) : 0;
  const place = (atoms: Atom[], ang: number, ox: number, side: -1 | 1) =>
    atoms.map((a) => {
      const c = Math.cos(ang);
      const sn = Math.sin(ang);
      return { ...a, px: ox + (a.x * c - a.y * sn) * unit, py: cy + (a.x * sn + a.y * c) * unit, side };
    });
  const A = place(mol.a, rot.a, cx - (d / 2) * unit, -1);
  const B = place(mol.b, rot.b, cx + (d / 2) * unit, 1);
  // Bei wirksamen Stößen fliegen die Produkte auseinander, das übertragene Atom geht mit B
  const after = eff && p >= 0.55;
  const drawn: { el: string; px: number; py: number }[] = [];
  for (const at of A) {
    if (at.moves && eff && s.phase !== null && p >= 0.45) {
      // vom Platz in A zum Partner B
      const target = { px: B[0]!.px - unit * 0.95, py: B[0]!.py };
      const startX = cx - (contact / 2) * unit + at.x * unit;
      const startY = cy + at.y * unit;
      const tx = after ? target.px : startX + (target.px - startX) * transfer;
      const ty = after ? target.py : startY + (target.py - startY) * transfer;
      drawn.push({ el: at.el, px: tx, py: ty });
    } else drawn.push({ el: at.el, px: at.px, py: at.py });
  }
  for (const at of B) drawn.push({ el: at.el, px: at.px, py: at.py });
  // Bei H₂ + I₂ bilden sich zwei HI: oberes Paar und unteres Paar trennen sich senkrecht
  if (s.rx.id === 'h2i2' && after) {
    const sep = ((p - 0.55) / 0.45) * Math.max(0, Math.min(unit * 1.6, molH / 2 - unit * 1.1));
    for (const at of drawn) at.py += at.py < cy ? -sep : sep;
  }
  for (const at of drawn) drawSphere(g, at.px, at.py, (RADIUS[at.el] ?? 0.4) * unit, atomColor(v.colors, at.el), { dark: v.th.dark });
  // Geschwindigkeitspfeile vor dem Stoß
  if (s.phase === null || p < 0.45) {
    // höchstens so lang, dass sich die beiden Pfeile nicht treffen
    const len = Math.max(8, Math.min(area.w * 0.18, 18 + Math.sqrt(s.e) * 4, (d / 2 + 1.2) * unit - 14));
    speedArrow(v, cx - (d / 2) * unit - unit * 1.2, area.y + 14, len, 1);
    speedArrow(v, cx + (d / 2) * unit + unit * 1.2, area.y + 14, len, -1);
  }
  // Ergebnis
  if (note) {
    const done = s.phase !== null;
    const col = !done ? v.th.muted : collisionVerdict(s.rx, s.e, s.o) === 'ok' ? v.th.series[2]! : v.th.series[3]!;
    const size = done ? 13 : 12;
    wrap(v, note, area.w, 13, 700).forEach((ln, n) => label(v, ln, cx, area.y + area.h - 8 - (noteLines - 1 - n) * 17, { size, weight: done ? 700 : 400, align: 'center', color: col }));
  }
  // Kontaktblitz
  if (s.phase !== null && p >= 0.43 && p <= 0.57) {
    g.save();
    g.strokeStyle = withAlpha(eff ? '#ffcf3a' : v.th.muted, 0.9);
    g.lineWidth = 2;
    g.beginPath();
    g.arc(cx, cy, Math.max(0, unit * 0.9), 0, Math.PI * 2);
    g.stroke();
    g.restore();
  }
}

function speedArrow(v: View, x: number, y: number, len: number, dir: 1 | -1): void {
  const g = v.g;
  g.save();
  g.strokeStyle = v.th.series[1]!;
  g.fillStyle = v.th.series[1]!;
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(x, y);
  g.lineTo(x + dir * len, y);
  g.stroke();
  g.beginPath();
  g.moveTo(x + dir * (len + 6), y);
  g.lineTo(x + dir * len, y - 4);
  g.lineTo(x + dir * len, y + 4);
  g.closePath();
  g.fill();
  g.restore();
}

/* ---------------- Energiediagramm ---------------- */

function drawEnergyCard(v: View, r: Rect, s: CollisionView): void {
  card(v, r, v.th.series[4]);
  const y = cardTitle(v, r, v.tr('energyTitle'), v.th.series[4]);
  const eff = effectiveCollision(s.rx, s.e, s.o);
  // Bei falscher Ausrichtung kommt die Kugel nicht über den Berg, auch mit genug Energie
  const climb = s.o === 'gut' ? climbFraction(s.e, s.rx.ea) : Math.min(0.9, climbFraction(s.e, s.rx.ea));
  const ball = s.phase === null ? 0 : ballPosition(s.phase, climb, eff);
  drawProfile(v, { x: r.x + 10, y, w: r.w - 20, h: r.y + r.h - y - 4 }, {
    ea: s.rx.ea,
    dH: s.rx.dH,
    ball,
    ballColor: eff ? v.th.series[2] : v.th.series[1],
    level: { e: s.e, text: s.numbers ? `E = ${v.fmt.num(s.e, 0)} kJ/mol` : v.tr('collEnergy'), color: v.th.series[1]! },
    numbers: s.numbers,
    reverse: !s.simple && s.numbers && r.w >= 400,
  });
}

/* ---------------- Seitenkarte ---------------- */

/** Höhe, die die Seitenkarte ohne Kürzung braucht (unsichtbarer Probelauf) */
function sideNeed(v: View, w: number, s: CollisionView): number {
  const g = v.g;
  g.save();
  g.globalAlpha = 0;
  const bottom = drawSide(v, { x: 0, y: 0, w, h: 4000 }, s, true);
  g.restore();
  return Math.ceil(bottom) + 12;
}

function drawSide(v: View, r: Rect, s: CollisionView, phone: boolean): number {
  card(v, r, v.th.series[2]);
  let y = cardTitle(v, r, v.tr('collTitle'), v.th.series[2]);
  const x0 = r.x + 16;
  const w = r.w - 32;
  y += paragraph(v, v.tr('collRule'), x0, y, w, { size: 12.5, weight: 600 }) + 6;
  // niedrige Karte (Handy): Zähler und Erwartung vor Tabelle und Erklärungen
  const compact = r.h < 330;
  const counter = () => {
    label(v, v.tr('counter', { n: s.tries, k: s.hits }), x0, y + 8, { size: 13, weight: 650 });
    y += 24;
    if (!s.simple && s.numbers) {
      const frac = collisionFractionAbove(s.rx.ea, s.T) / 3;
      const txt = frac > 1e-3 ? v.fmt.num(frac * 100, 2) + ' %' : sciText(v, frac);
      y += paragraph(v, v.tr('expectRandom', { t: v.fmt.num(s.T - 273.15, 0), f: txt }), x0, y, w, { size: 11.5, color: v.th.muted, maxLines: 4, whole: true }) + 4;
    }
  };
  if (compact) counter();
  y += paragraph(v, `${v.tr('fitIs')} ${loc(v, s.rx.fit)}`, x0, y, w, { size: 12, color: v.th.muted, maxLines: 3, whole: true }) + 8;
  // Handy (gestapelt): keine Tabelle – E und E_A stehen schon im Energiediagramm
  if (s.numbers && !phone) {
    const vNow = relativeSpeed(s.rx, s.e);
    const vMin = relativeSpeed(s.rx, s.rx.ea);
    const vMean = meanRelativeSpeed(s.rx, s.T);
    const rows = [
      [v.tr('rowNow'), `${v.fmt.num(s.e, 0)} kJ/mol`, `${v.fmt.num(vNow, 0)} m/s`],
      [v.tr('rowNeed'), `${v.fmt.num(s.rx.ea, 0)} kJ/mol`, `${v.fmt.num(vMin, 0)} m/s`],
      [v.tr('rowMean', { t: v.fmt.num(s.T - 273.15, 0) }), '', `${v.fmt.num(vMean, 0)} m/s`],
    ];
    // passen drei Spalten nicht nebeneinander, entfällt die Geschwindigkeits-Spalte (Energie ist das Wichtige)
    const mw = (i: number) => Math.max(...rows.map((rw) => measure(v, rw[i]!, 11.5))) + 12;
    if (mw(0) + mw(1) + mw(2) <= w) y += table(v, x0, y, w, [0, 0.42, 0.7], ['', 'E', 'v'], rows, { size: 11.5, rowH: 19, align: ['left', 'right', 'right'] }) + 6;
    else y += table(v, x0, y, w, [0, 0.6], ['', 'E'], rows.filter((rw) => rw[1]).map((rw) => rw.slice(0, 2)), { size: 11.5, rowH: 19, align: ['left', 'right'] }) + 6;
    if (!s.simple) y += paragraph(v, v.tr('speedNote'), x0, y, w, { size: 11, color: v.th.muted, maxLines: 3, whole: true }) + 8;
  }
  if (!compact) counter();
  return y + 4 + paragraph(v, v.tr('collExplain'), x0, y + 4, w, { size: 11.5, color: v.th.muted, maxLines: Math.floor((r.y + r.h - y - 12) / 16), whole: true }) - r.y;
}

/** Kleine Zahl als „1,2 · 10⁻⁵“ */
export function sciText(v: View, x: number, digits = 1): string {
  if (x <= 0) return '0';
  const e = Math.floor(Math.log10(x));
  const m = x / Math.pow(10, e);
  const sup = String(e).replace('-', '⁻').replace(/\d/g, (d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(d)]!);
  return `${v.fmt.fixed(m, digits)} · 10${sup}`;
}
