/**
 * Kleine Formelzeichnung für den Mechanismus: Atome und Gruppen auf einem
 * Raster (Bindungslänge 1), Bindungen (an den Beschriftungen gekürzt),
 * freie Elektronenpaare als Striche, Ladungen im Kreis, ¹⁸O-Markierung.
 * Zwischen zwei Stufen wird überblendet: Atome mit gleicher ID wandern.
 * Liefert Anker (Atom, freies Paar, Bindungsmitte) für Elektronenpfeile.
 */
import { withAlpha } from '../../../sim-core';
import { drawAtom, drawCircledCharge, drawLonePair, mixColor } from '../../../sim-core/chem';
import { label, measure, type View } from './common';
import type { Anchor, FAtom, FBond, Stage } from './model';

export interface Pt {
  x: number;
  y: number;
}

export interface FormulaGeometry {
  atom: (id: string) => Pt | null;
  lonePair: (id: string, k: number) => Pt | null;
  bond: (a: string, b: string) => Pt | null;
  anchor: (an: Anchor) => Pt | null;
  /** Begrenzung in px */
  box: { minX: number; maxX: number; minY: number; maxY: number };
}

export interface FormulaOptions {
  /** Pixel je Bindungslänge */
  unit: number;
  /** Ursprung (Carbonyl-C) in px */
  ox: number;
  oy: number;
  /** ¹⁸O hervorheben */
  iso: boolean;
  /** Teilchen hervorheben (andere blasser) */
  focus?: string[] | null;
  /** nur diese Teilchen zeichnen */
  only?: string[] | null;
  color?: string;
  /** Darstellung: Strukturformel (Standard), Kugel-Stab oder Kalotten */
  model?: FormulaModel;
}

export type FormulaModel = 'struct' | 'ballstick' | 'spacefill';

/** Hauptelement einer Gruppe (CH₃ → C, OH → O, H → H). */
function mainElement(at: FAtom): string {
  const m = at.f.match(/[A-Z][a-z]?/g) ?? ['C'];
  return m.find((e) => e !== 'H') ?? m[0]!;
}

/** Kugelradius im Modell (px). */
function sphereRadius(at: FAtom, unit: number, model: FormulaModel): number {
  const el = mainElement(at);
  const base = el === 'H' ? 0.17 : el === 'C' ? 0.27 : 0.25;
  // Gruppen (CH₃, C₂H₅) etwas größer
  const group = at.f.length > 2 ? 1.18 : 1;
  return unit * base * group * (model === 'spacefill' ? 2.3 : 1.3);
}

const ISO_COLOR_INDEX = 4;

export function isoColor(v: View): string {
  return v.th.series[ISO_COLOR_INDEX]!;
}

function atomText(at: FAtom, iso: boolean): string {
  return iso && at.iso ? '¹⁸O' : at.t;
}

/** Halbe Breite/Höhe des Beschriftungsfelds (zum Kürzen der Bindungen). */
function halfBox(v: View, at: FAtom, size: number, iso: boolean): { w: number; h: number } {
  return { w: measure(v, atomText(at, iso).replace(/_\{(\d+)\}/g, '$1'), size, 600) / 2 + size * 0.12, h: size * 0.62 };
}

/** Schnitt einer Strecke vom Mittelpunkt mit dem Rechteck (Anteil t an der Strecke). */
function clipT(dx: number, dy: number, hw: number, hh: number): number {
  const tx = Math.abs(dx) > 1e-9 ? hw / Math.abs(dx) : Infinity;
  const ty = Math.abs(dy) > 1e-9 ? hh / Math.abs(dy) : Infinity;
  return Math.min(1, tx, ty);
}

export function stageAtom(s: Stage, id: string): FAtom | undefined {
  return s.atoms.find((a) => a.id === id);
}

/** Stufe mit überschriebener Grenzformel (für die Anzeige der zweiten Grenzformel). */
export function resonanceStage(s: Stage): Stage | null {
  const r = s.resonance;
  if (!r) return null;
  const atoms = s.atoms.map((at) => (r.atoms[at.id] ? { ...at, ...r.atoms[at.id] } : at));
  const keys = new Set(r.bonds.map((b) => [b.a, b.b].sort().join('|')));
  const bonds = [...s.bonds.filter((b) => !keys.has([b.a, b.b].sort().join('|'))), ...r.bonds];
  return { ...s, atoms, bonds, arrows: [], wrong: undefined };
}

/** Atomposition in px (mit Überblendung von `prev`). */
function blendPos(at: FAtom, prev: Stage | null, t: number, o: FormulaOptions): Pt {
  const p = prev ? stageAtom(prev, at.id) : undefined;
  const ease = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  const x = p ? p.x + (at.x - p.x) * ease : at.x;
  const y = p ? p.y + (at.y - p.y) * ease : at.y;
  return { x: o.ox + x * o.unit, y: o.oy + y * o.unit };
}

/**
 * Zeichnet eine Stufe; `prev` und `t` (0–1) blenden von der vorigen Stufe
 * über. Gibt die Geometrie für Pfeile zurück.
 */
export function drawFormula(v: View, s: Stage, o: FormulaOptions, prev: Stage | null = null, t = 1): FormulaGeometry {
  const g = v.g;
  const size = Math.max(11, Math.min(22, o.unit * 0.42));
  const color = o.color ?? v.th.text;
  const lw = Math.max(1.4, size * 0.085);
  const visible = (at: FAtom) => !o.only || o.only.includes(at.mol);
  const dim = (at: FAtom) => (o.focus && !o.focus.includes(at.mol) ? 0.38 : 1);
  const model = o.model ?? 'struct';
  const pos = new Map<string, Pt>();
  for (const at of s.atoms) pos.set(at.id, blendPos(at, prev, prev ? t : 1, o));
  const atomOf = new Map(s.atoms.map((a) => [a.id, a] as const));

  const box = { minX: Infinity, maxX: -Infinity, minY: Infinity, maxY: -Infinity };
  const grow = (x: number, y: number) => {
    box.minX = Math.min(box.minX, x);
    box.maxX = Math.max(box.maxX, x);
    box.minY = Math.min(box.minY, y);
    box.maxY = Math.max(box.maxY, y);
  };

  // Bindungen: alte ausblenden, neue einblenden
  const key = (b: FBond) => [b.a, b.b].sort().join('|') + ':' + b.order;
  const now = new Map(s.bonds.map((b) => [key(b), b] as const));
  const before = prev ? new Map(prev.bonds.map((b) => [key(b), b] as const)) : null;
  const bondList: { b: FBond; alpha: number }[] = [];
  for (const [k, b] of now) bondList.push({ b, alpha: before && !before.has(k) ? t : 1 });
  if (before && t < 1) for (const [k, b] of before) if (!now.has(k) && atomOf.has(b.a) && atomOf.has(b.b)) bondList.push({ b, alpha: 1 - t });

  const bondMid = new Map<string, Pt>();
  for (const { b, alpha } of bondList) {
    const A = atomOf.get(b.a);
    const B = atomOf.get(b.b);
    if (!A || !B || !visible(A) || !visible(B)) continue;
    const pa = pos.get(b.a)!;
    const pb = pos.get(b.b)!;
    const dx = pb.x - pa.x;
    const dy = pb.y - pa.y;
    const lenAB = Math.hypot(dx, dy) || 1;
    const ha = halfBox(v, A, size, o.iso);
    const hb = halfBox(v, B, size, o.iso);
    const ta = model === 'struct' ? clipT(dx, dy, ha.w, ha.h) : model === 'ballstick' ? (sphereRadius(A, o.unit, model) * 0.6) / lenAB : 0;
    const tb = model === 'struct' ? clipT(dx, dy, hb.w, hb.h) : model === 'ballstick' ? (sphereRadius(B, o.unit, model) * 0.6) / lenAB : 0;
    const x1 = pa.x + dx * ta;
    const y1 = pa.y + dy * ta;
    const x2 = pb.x - dx * tb;
    const y2 = pb.y - dy * tb;
    if (ta + tb >= 1) continue;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;
    if (model === 'spacefill') {
      // Kalotten: Bindungen liegen in den Kugeln; nur die Mitte für Pfeile merken
      if (alpha >= 0.5 || !bondMid.has([b.a, b.b].sort().join('|'))) bondMid.set([b.a, b.b].sort().join('|'), { x: (x1 + x2) / 2, y: (y1 + y2) / 2 });
      continue;
    }
    g.save();
    g.globalAlpha *= alpha * Math.min(dim(A), dim(B));
    g.strokeStyle = model === 'ballstick' ? mixColor(v.th.muted, v.th.text, 0.3) : color;
    g.lineWidth = model === 'ballstick' ? Math.max(3, o.unit * 0.09) : lw;
    g.lineCap = 'round';
    g.beginPath();
    if (b.order === 2) {
      const d = model === 'ballstick' ? Math.max(3, o.unit * 0.075) : size * 0.17;
      g.moveTo(x1 + nx * d, y1 + ny * d);
      g.lineTo(x2 + nx * d, y2 + ny * d);
      g.moveTo(x1 - nx * d, y1 - ny * d);
      g.lineTo(x2 - nx * d, y2 - ny * d);
    } else {
      g.moveTo(x1, y1);
      g.lineTo(x2, y2);
    }
    g.stroke();
    g.restore();
    if (alpha >= 0.5 || !bondMid.has([b.a, b.b].sort().join('|'))) bondMid.set([b.a, b.b].sort().join('|'), { x: (x1 + x2) / 2, y: (y1 + y2) / 2 });
  }

  // Atome
  const lpPos = new Map<string, Pt>();
  for (const at of s.atoms) {
    if (!visible(at)) continue;
    const p = pos.get(at.id)!;
    const pa = prev ? stageAtom(prev, at.id) : undefined;
    const fadeIn = prev && !pa ? t : 1;
    const text = atomText(at, o.iso);
    const isIso = o.iso && at.iso;
    g.save();
    g.globalAlpha *= fadeIn * dim(at);
    if (isIso) {
      g.fillStyle = withAlpha(isoColor(v), v.th.dark ? 0.28 : 0.16);
      g.beginPath();
      g.arc(p.x, p.y, size * 0.95, 0, Math.PI * 2);
      g.fill();
    }
    const R = sphereRadius(at, o.unit, model);
    if (model === 'struct') {
      // Gruppen wie H₃C: Mittelpunkt am Text
      label(v, text, p.x, p.y, { size, weight: 600, align: 'center', color: isIso ? isoColor(v) : color });
      const hb = halfBox(v, at, size, o.iso);
      grow(p.x - hb.w, p.y - hb.h);
      grow(p.x + hb.w, p.y + hb.h);
    } else {
      const el = mainElement(at);
      drawAtom(g, { symbol: el, x: p.x, y: p.y, radius: R, scale: 1, colors: v.colors, theme: v.th, shadow: model === 'spacefill', label: false });
      // Beschriftung (bei Gruppen die Gruppe) auf der Kugel
      label(v, text, p.x, p.y, { size: Math.max(10, Math.min(size, R * (at.f.length > 2 ? 0.75 : 1.05))), weight: 650, align: 'center', color: el === 'H' ? '#333333' : '#ffffff' });
      grow(p.x - R, p.y - R);
      grow(p.x + R, p.y + R);
    }
    // freie Elektronenpaare (bei Überblendung: neue Anzahl einblenden)
    const pairs = at.lp ?? [];
    const prevPairs = pa?.lp ?? pairs;
    pairs.forEach((deg, k) => {
      const ang = (deg * Math.PI) / 180;
      const extra = k >= prevPairs.length ? t : 1;
      const r = model === 'struct' ? size * 0.82 : R * 1.12;
      g.save();
      g.globalAlpha *= model === 'struct' ? extra : 0;
      drawLonePair(g, p.x + Math.cos(ang) * (r - size * 0.66) * 1, p.y + Math.sin(ang) * (r - size * 0.66), ang, size, 'line', isIso ? isoColor(v) : color, lw);
      g.restore();
      const cx = p.x + Math.cos(ang) * r;
      const cy = p.y + Math.sin(ang) * r;
      lpPos.set(`${at.id}:${k}`, { x: cx, y: cy });
      grow(cx, cy);
    });
    if (at.charge) {
      const c = at.charge;
      const prevCharge = pa?.charge ?? 0;
      g.save();
      g.globalAlpha *= prevCharge === c ? 1 : t;
      const freeAng = chargeAngle(at, s);
      const cd = model === 'struct' ? size * 0.95 : R + size * 0.3;
      drawCircledCharge(g, p.x + Math.cos(freeAng) * cd, p.y + Math.sin(freeAng) * cd, c, size * 0.3, v.th, lw * 0.85);
      g.restore();
    }
    g.restore();
  }

  const atom = (id: string) => pos.get(id) ?? null;
  const lonePair = (id: string, k: number) => lpPos.get(`${id}:${k}`) ?? null;
  const bond = (a: string, b: string) => bondMid.get([a, b].sort().join('|')) ?? null;
  return {
    atom,
    lonePair,
    bond,
    anchor: (an) => ('atom' in an ? atom(an.atom) : 'lp' in an ? lonePair(an.lp, an.k) : bond(an.bond[0], an.bond[1])),
    box,
  };
}

/** Richtung für das Ladungssymbol: möglichst weit weg von Bindungen und Elektronenpaaren. */
export function chargeAngle(at: FAtom, s: Stage): number {
  const taken: number[] = (at.lp ?? []).map((d) => (d * Math.PI) / 180);
  for (const b of s.bonds) {
    const other = b.a === at.id ? b.b : b.b === at.id ? b.a : null;
    if (!other) continue;
    const o = s.atoms.find((x) => x.id === other);
    if (o) taken.push(Math.atan2(o.y - at.y, o.x - at.x));
  }
  const candidates = [-45, -135, 45, 135, -90, 0, 180, 90].map((d) => (d * Math.PI) / 180);
  let best = candidates[0]!;
  let bestGap = -1;
  for (const c of candidates) {
    let gap = Math.PI;
    for (const tk of taken) {
      let d = Math.abs(c - tk) % (2 * Math.PI);
      if (d > Math.PI) d = 2 * Math.PI - d;
      gap = Math.min(gap, d);
    }
    // erste Schrägrichtung mit genügend Abstand bevorzugen (wie im Schulbuch oben rechts)
    if (gap >= (40 * Math.PI) / 180) return c;
    if (gap > bestGap + 1e-6) {
      bestGap = gap;
      best = c;
    }
  }
  return best;
}

/** Ausdehnung einer Stufe in Rastereinheiten (ohne Beschriftungen). */
export function stageExtent(s: Stage, only?: string[] | null): { minX: number; maxX: number; minY: number; maxY: number } {
  const atoms = s.atoms.filter((a) => !only || only.includes(a.mol));
  return {
    minX: Math.min(...atoms.map((a) => a.x)),
    maxX: Math.max(...atoms.map((a) => a.x)),
    minY: Math.min(...atoms.map((a) => a.y)),
    maxY: Math.max(...atoms.map((a) => a.y)),
  };
}
