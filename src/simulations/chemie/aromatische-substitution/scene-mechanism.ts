/**
 * Ansicht „Mechanismus“: fünf Stufen der elektrophilen Erstsubstitution
 * (Edukte mit Katalysator, Elektrophil, π-Komplex, σ-Komplex, Produkte) mit
 * Elektronenpaar-Pfeilen, Grenzformeln des σ-Komplexes, Pfeilprüfung,
 * Schrittliste, Gleichung mit Bilanz und kleinem Energieprofil.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { drawCircledCharge, drawElectronArrow, drawGlow, drawGrowingArrow, drawProcessThread, drawReactionArrow, mechTiming } from '../../../sim-core/chem';
import { card, cardTitle, equationText, label, loc, measure, paragraph, wrap, type View } from './common';
import {
  attackedHybrid,
  equationBalanced,
  reaction,
  ringPiElectrons,
  sigmaStructures,
  stageEquation,
  STEP_IDS,
  stepArrows,
  substitutionProfile,
  wrongArrow,
  type ArrowAnchor,
  type ArrowSpec,
  type Reaction,
  type ReactionId,
} from './model';
import { drawProfile } from './profile';
import { drawRing, ringPoint, type Pt } from './ring';

export interface MechState {
  reaction: ReactionId;
  stage: number;
  /** 0–1 nach einem Schrittwechsel (Einblenden) */
  progress: number;
  resonance: boolean;
  wrong: boolean;
  numbers: boolean;
  simple: boolean;
  selectedArrow: number | null;
  /** laufende Zeit in s (Pulsieren) */
  time?: number;
}

/* ------------------------------------------------------------------ */
/* Kleine Formeln in einer Reihe (Atome, Bindungen, freie Paare)        */
/* ------------------------------------------------------------------ */

type Side = 'u' | 'd' | 'l' | 'r';

export interface ChainAtom {
  t: string;
  lp?: Side[];
  charge?: number;
}
export type ChainLink = '–' | '=' | '···';
export type ChainItem = ChainAtom | ChainLink;

export interface ChainGeometry {
  atoms: { x: number; y: number; w: number }[];
  bonds: Pt[];
  lonePairs: Record<string, Pt>;
  width: number;
}

/** Breite einer Reihe (zum Ausrichten). */
export function chainWidth(v: View, items: readonly ChainItem[], size: number): number {
  let w = 0;
  for (const it of items) {
    if (typeof it === 'string') w += it === '···' ? size * 1.5 : size * 1.1;
    else w += measure(v, it.t, size, 600) + (it.lp?.includes('l') ? size * 0.35 : 0) + (it.charge ? size * 0.55 : it.lp?.includes('r') ? size * 0.35 : 0);
  }
  return w;
}

/** Zeichnet eine Reihe ab x (linker Rand), Mitte y. */
export function drawChain(v: View, items: readonly ChainItem[], x: number, y: number, size: number, o: { color?: string; alpha?: number } = {}): ChainGeometry {
  const g = v.g;
  const color = o.color ?? v.th.text;
  const atoms: ChainGeometry['atoms'] = [];
  const bonds: Pt[] = [];
  const lonePairs: Record<string, Pt> = {};
  let cx = x;
  let prevRight = x;
  g.save();
  g.globalAlpha *= o.alpha ?? 1;
  items.forEach((it, idx) => {
    if (typeof it === 'string') {
      const len = it === '···' ? size * 1.5 : size * 1.1;
      const a = prevRight + size * 0.08;
      const b = prevRight + len - size * 0.08;
      g.strokeStyle = color;
      g.lineWidth = Math.max(1.3, size * 0.08);
      g.lineCap = 'round';
      if (it === '···') g.setLineDash([size * 0.12, size * 0.18]);
      g.beginPath();
      if (it === '=') {
        g.moveTo(a, y - size * 0.1);
        g.lineTo(b, y - size * 0.1);
        g.moveTo(a, y + size * 0.1);
        g.lineTo(b, y + size * 0.1);
      } else {
        g.moveTo(a, y);
        g.lineTo(b, y);
      }
      g.stroke();
      g.setLineDash([]);
      bonds.push({ x: (a + b) / 2, y });
      prevRight += len;
      cx = prevRight;
      return;
    }
    const tw = measure(v, it.t, size, 600);
    const padL = it.lp?.includes('l') ? size * 0.35 : 0;
    const padR = it.charge ? size * 0.55 : it.lp?.includes('r') ? size * 0.35 : 0;
    const mx = cx + padL + tw / 2;
    label(v, it.t, mx, y, { size, weight: 600, align: 'center', color });
    atoms.push({ x: mx, y, w: tw });
    const dot = (px: number, py: number) => {
      g.fillStyle = color;
      g.beginPath();
      g.arc(px, py, Math.max(1.4, size * 0.075), 0, Math.PI * 2);
      g.fill();
    };
    for (const s of it.lp ?? []) {
      const d = size * 0.16;
      if (s === 'u' || s === 'd') {
        const py = y + (s === 'u' ? -size * 0.72 : size * 0.68);
        dot(mx - d, py);
        dot(mx + d, py);
        lonePairs[`${atoms.length - 1}${s}`] = { x: mx, y: py };
      } else {
        const px = s === 'l' ? mx - tw / 2 - size * 0.2 : mx + tw / 2 + size * 0.2;
        dot(px, y - d);
        dot(px, y + d);
        lonePairs[`${atoms.length - 1}${s}`] = { x: px, y };
      }
    }
    if (it.charge) drawCircledCharge(g, mx + tw / 2 + size * 0.22, y - size * 0.55, it.charge, size * 0.27, v.th, size * 0.08);
    prevRight = cx + padL + tw + padR;
    cx = prevRight;
    void idx;
  });
  g.restore();
  return { atoms, bonds, lonePairs, width: prevRight - x };
}

/* ------------------------------------------------------------------ */
/* Formeln je Reaktion                                                   */
/* ------------------------------------------------------------------ */

const X = (id: ReactionId) => (id === 'chlor' ? 'Cl' : 'Br');

/** Reagenz mit Katalysator (Stufe 0). Index des Atoms, an das das Bindungselektronenpaar wandert. */
export function reagentChain(id: ReactionId): { items: ChainItem[]; target: number } {
  switch (id) {
    case 'brom':
    case 'chlor': {
      const x = X(id);
      return { items: [{ t: x, lp: ['u', 'd', 'l'] }, '–', { t: x, lp: ['u', 'd'] }, '···', { t: id === 'brom' ? 'FeBr_{3}' : 'FeCl_{3}' }], target: 1 };
    }
    case 'nitro':
      return { items: [{ t: 'O_{2}N' }, '–', { t: 'OH_{2}', charge: 1, lp: ['u'] }], target: 1 };
    case 'alkyl':
      return { items: [{ t: 'H_{3}C' }, '–', { t: 'Cl', lp: ['u', 'd'] }, '···', { t: 'AlCl_{3}' }], target: 1 };
    case 'acyl':
      return { items: [{ t: 'H_{3}C–CO' }, '–', { t: 'Cl', lp: ['u', 'd'] }, '···', { t: 'AlCl_{3}' }], target: 1 };
  }
}

/** Elektrophil (Stufe 1, 2). Index des Atoms, das die neue Bindung bekommt. */
export function electrophileChain(id: ReactionId): { items: ChainItem[]; center: number } {
  switch (id) {
    case 'brom':
    case 'chlor':
      return { items: [{ t: X(id), lp: ['u', 'd', 'l'], charge: 1 }], center: 0 };
    case 'nitro':
      return { items: [{ t: 'O', lp: ['u', 'd', 'l'] }, '=', { t: 'N', charge: 1 }, '=', { t: 'O', lp: ['u', 'd'] }], center: 1 };
    case 'alkyl':
      return { items: [{ t: 'H_{3}C', charge: 1 }], center: 0 };
    case 'acyl':
      return { items: [{ t: 'H_{3}C' }, '–', { t: 'C', charge: 1 }, '=', { t: 'O', lp: ['u', 'd'] }], center: 1 };
  }
}

/** Base mit freiem Elektronenpaar rechts (Stufe 3). */
export function baseChain(id: ReactionId): ChainItem[] {
  switch (id) {
    case 'brom':
      return [{ t: 'Br_{3}Fe', charge: -1 }, '–', { t: 'Br', lp: ['u', 'd', 'r'] }];
    case 'chlor':
      return [{ t: 'Cl_{3}Fe', charge: -1 }, '–', { t: 'Cl', lp: ['u', 'd', 'r'] }];
    case 'nitro':
      return [{ t: 'HO_{3}S' }, '–', { t: 'O', charge: -1, lp: ['u', 'd', 'r'] }];
    default:
      return [{ t: 'Cl_{3}Al', charge: -1 }, '–', { t: 'Cl', lp: ['u', 'd', 'r'] }];
  }
}

/** Gegenion bzw. weitere Teilchen nach Bildung des Elektrophils. */
export function spectatorText(id: ReactionId, stage: number): string {
  if (id === 'nitro') return stage >= 4 ? '+ H_{2}SO_{4} + H_{3}O⁺ + HSO_{4}⁻' : stage >= 1 ? (stage === 1 ? '+ H_{3}O⁺ + 2 HSO_{4}⁻' : '+ H_{3}O⁺ + HSO_{4}⁻') : '';
  if (stage === 1 || stage === 2) return id === 'brom' ? '+ FeBr_{4}⁻' : id === 'chlor' ? '+ FeCl_{4}⁻' : '+ AlCl_{4}⁻';
  return '';
}

/** Nebenprodukt und zurückgebildeter Katalysator (Stufe 4). */
export function byproductChain(id: ReactionId): { items: ChainItem[]; after: string } {
  switch (id) {
    case 'brom':
      return { items: [{ t: 'H' }, '–', { t: 'Br', lp: ['u', 'd', 'r'] }], after: '+ FeBr_{3}' };
    case 'chlor':
      return { items: [{ t: 'H' }, '–', { t: 'Cl', lp: ['u', 'd', 'r'] }], after: '+ FeCl_{3}' };
    case 'nitro':
      return { items: [{ t: 'H_{2}SO_{4}' }], after: '+ H_{3}O⁺ + HSO_{4}⁻' };
    default:
      return { items: [{ t: 'H' }, '–', { t: 'Cl', lp: ['u', 'd', 'r'] }], after: '+ AlCl_{3}' };
  }
}

/** Gruppe am Ring (Anzeige). */
export function groupText(r: Reaction): string {
  return { brom: 'Br', chlor: 'Cl', nitro: 'NO_{2}', alkyl: 'CH_{3}', acyl: 'COCH_{3}' }[r.id];
}

/* ------------------------------------------------------------------ */
/* σ-Komplex                                                             */
/* ------------------------------------------------------------------ */

/** Ring mit sp³-Ecke 0 (H links, E rechts oben). Gibt die Lage von H, E und der C–H-Bindung zurück. */
export function drawSigmaRing(
  v: View,
  cx: number,
  cy: number,
  R: number,
  o: { group: string; doubles?: number[]; plus?: number; horseshoe?: boolean; color?: string; size?: number; hColor?: string },
): { H: Pt; E: Pt; CH: Pt; top: Pt } {
  const g = v.g;
  const color = o.color ?? v.th.text;
  const lw = Math.max(1.4, R * 0.045);
  drawRing(v, cx, cy, R, { doubles: o.doubles ?? [], color, lineWidth: lw });
  const top = ringPoint(cx, cy, R, 0);
  const size = o.size ?? Math.max(11, Math.min(20, R * 0.32));
  const len = R * 0.62;
  const ang = (deg: number) => (deg * Math.PI) / 180;
  const hp = { x: top.x + Math.cos(ang(-140)) * len, y: top.y + Math.sin(ang(-140)) * len };
  const ep = { x: top.x + Math.cos(ang(-40)) * len, y: top.y + Math.sin(ang(-40)) * len };
  g.save();
  g.strokeStyle = color;
  g.lineWidth = lw;
  g.lineCap = 'round';
  for (const p of [hp, ep]) {
    g.beginPath();
    g.moveTo(top.x, top.y);
    g.lineTo(top.x + (p.x - top.x) * 0.72, top.y + (p.y - top.y) * 0.72);
    g.stroke();
  }
  g.restore();
  label(v, 'H', hp.x - size * 0.15, hp.y - size * 0.12, { size, weight: 600, align: 'center', color: o.hColor ?? color });
  label(v, o.group, ep.x + size * 0.15, ep.y - size * 0.12, { size, weight: 600, align: 'left', color: v.th.series[1] });
  if (o.horseshoe) {
    g.save();
    g.strokeStyle = color;
    g.lineWidth = lw;
    g.setLineDash([lw * 2.4, lw * 2]);
    g.beginPath();
    g.arc(cx, cy, R * 0.6, ang(-30), ang(210), false);
    g.stroke();
    g.restore();
    drawCircledCharge(g, cx, cy + R * 0.12, 1, Math.max(6, R * 0.13), v.th, lw * 0.9);
  } else if (o.plus !== undefined && o.plus >= 0) {
    const p = ringPoint(cx, cy, R * 0.68, o.plus);
    drawCircledCharge(g, p.x, p.y, 1, Math.max(5.5, R * 0.13), v.th, lw * 0.9);
  }
  return { H: hp, E: ep, CH: { x: (top.x + hp.x) / 2, y: (top.y + hp.y) / 2 }, top };
}

/** Drei Grenzformeln des σ-Komplexes in eckigen Klammern, dazu die gemittelte Formel. */
export function drawSigmaResonance(v: View, r: Rect, group: string, o: { highlight?: number; alpha?: number } = {}): void {
  const g = v.g;
  const n = 3;
  const wide = r.w >= 520;
  const cols = wide ? 4 : 2;
  const rows = wide ? 1 : 2;
  const cellW = r.w / cols;
  const cellH = r.h / rows;
  const R = Math.max(18, Math.min(cellW * 0.22, cellH * 0.26, 52));
  const structures = sigmaStructures(0);
  g.save();
  g.globalAlpha *= o.alpha ?? 1;
  const centers: Pt[] = [];
  for (let i = 0; i < n + 1; i++) {
    const col = i % cols;
    const row = Math.floor(i / cols);
    centers.push({ x: r.x + cellW * (col + 0.5), y: r.y + cellH * row + cellH * 0.58 });
  }
  structures.forEach((s, i) => {
    const c = centers[i]!;
    const hl = o.highlight === i;
    if (hl) {
      g.save();
      g.fillStyle = withAlpha(v.th.series[0]!, v.th.dark ? 0.16 : 0.08);
      roundRect(g, c.x - cellW * 0.46, c.y - R * 2.1, cellW * 0.92, R * 3.3, 8);
      g.fill();
      g.restore();
    }
    drawSigmaRing(v, c.x, c.y, R, { group, doubles: s.doubles, plus: s.plus, size: Math.max(10, R * 0.36) });
    v.hit(`gf-${i}`, { x: c.x - R * 1.4, y: c.y - R * 2, w: R * 2.8, h: R * 3.2 }, v.tr('mGfHit', { k: i + 1 }));
    if (i < n - 1 && (wide || i % 2 === 0)) {
      const x1 = c.x + R * 1.25;
      const x2 = (wide ? centers[i + 1]!.x : c.x + cellW) - R * 1.25;
      if (x2 - x1 > 14) drawReactionArrow(g, x1, c.y, x2, c.y, { kind: 'resonance', color: v.th.text, lineWidth: 1.6, head: 7 });
    }
  });
  // Klammern um die drei Grenzformeln (nur nebeneinander)
  if (wide) {
    const x0 = centers[0]!.x - R * 1.5;
    const x1 = centers[2]!.x + R * 1.55;
    const y0 = centers[0]!.y - R * 2;
    const y1 = centers[0]!.y + R * 1.25;
    g.strokeStyle = v.th.text;
    g.lineWidth = 1.6;
    g.beginPath();
    g.moveTo(x0 + 7, y0);
    g.lineTo(x0, y0);
    g.lineTo(x0, y1);
    g.lineTo(x0 + 7, y1);
    g.moveTo(x1 - 7, y0);
    g.lineTo(x1, y0);
    g.lineTo(x1, y1);
    g.lineTo(x1 - 7, y1);
    g.stroke();
    label(v, '≙', (x1 + centers[3]!.x - R * 1.2) / 2, centers[3]!.y, { size: 20, align: 'center', color: v.th.muted });
  }
  const c = centers[3]!;
  drawSigmaRing(v, c.x, c.y, R, { group, horseshoe: true, size: Math.max(10, R * 0.36) });
  label(v, v.tr('mMean'), c.x, c.y + R * 1.45, { size: 11, align: 'center', color: v.th.muted });
  g.restore();
}

/* ------------------------------------------------------------------ */
/* Ansicht                                                               */
/* ------------------------------------------------------------------ */

export function mechanismAnnouncement(v: { tr: View['tr']; lang: View['lang'] }, id: ReactionId, stage: number): string {
  const r = reaction(id);
  return `${r.name[v.lang]}: ${v.tr(`step_${STEP_IDS[stage]}`)}`;
}

/** Profil-Stufe zur Mechanismus-Stufe (für die Markierung). */
export function profileIndex(stage: number): number {
  return stage <= 2 ? 0 : stage === 3 ? 2 : 4;
}

export function drawMechanism(v: View, r: Rect, s: MechState): void {
  const pad = 12;
  // Breit nach Seitenverhältnis (Handbuch): bei 700 px Fenster ≈ 610 × 370, gestapelt würde alles flachgedrückt
  const wide = r.w >= 600 && r.w / r.h >= 1.1;
  const main: Rect = wide ? { x: r.x + pad, y: r.y + pad, w: r.w * 0.6 - pad * 1.5, h: r.h - 2 * pad } : { x: r.x + pad, y: r.y + pad, w: r.w - 2 * pad, h: Math.max(Math.min(r.h * 0.5, 420) * 0.72, Math.min(r.h * 0.5, 420) - (r.w < 480 ? 90 : 0)) };
  const side: Rect = wide ? { x: main.x + main.w + pad, y: r.y + pad, w: r.w - main.w - 3 * pad, h: r.h - 2 * pad } : { x: r.x + pad, y: main.y + main.h + pad, w: r.w - 2 * pad, h: r.h - main.h - 3 * pad };
  const rx = reaction(s.reaction);
  drawStage(v, main, rx, s);
  drawSide(v, side, rx, s);
}

function drawStage(v: View, c: Rect, rx: Reaction, s: MechState): void {
  const g = v.g;
  card(v, c);
  const stage = s.stage;
  const title = `${stage + 1}/5 · ${v.tr(`step_${STEP_IDS[stage]}`)}`;
  label(v, title, c.x + 16, c.y + 20, { size: 15, weight: 700 });
  if (c.w >= 420) label(v, loc(v, rx.name), c.x + c.w - 16, c.y + 20, { size: 12.5, align: 'right', color: v.th.muted });
  const full: Rect = { x: c.x + 8, y: c.y + 34, w: c.w - 16, h: c.h - 42 };
  const tm = mechTiming(s.progress);
  // unten: kleines Energieprofil mit Markierung der Stufe
  const showProfile = full.h >= 300;
  const body: Rect = showProfile ? { ...full, h: full.h * 0.68 } : full;
  if (showProfile) {
    const pr: Rect = { x: full.x + 4, y: body.y + body.h + 14, w: full.w - 8, h: full.h - body.h - 30 };
    label(v, v.tr(rx.id === 'brom' ? 'mProfile' : 'mProfileQual'), pr.x + 4, pr.y - 6, { size: 11.5, color: v.th.muted });
    const prevIdx = stage > 0 ? profileIndex(stage - 1) : 0;
    const marker = s.progress < 1 ? prevIdx + (profileIndex(stage) - prevIdx) * tm.grow : profileIndex(stage);
    drawProfile(v, pr, { stages: substitutionProfile(true), highlight: profileIndex(stage), marker, labels: false, small: true, dH: null });
  }
  g.save();
  g.globalAlpha = 0.15 + 0.85 * tm.enter;

  if (stage === 3 && s.resonance && !s.simple) {
    drawSigmaResonance(v, { x: body.x, y: body.y + 6, w: body.w, h: body.h - 6 }, groupText(rx));
    g.restore();
    return;
  }

  const R = Math.max(28, Math.min(body.w * (body.w < 420 ? 0.15 : 0.13), body.h * 0.2, 74));
  const size = Math.max(13, Math.min(22, R * 0.38));
  // Der Ring bleibt beim Schrittwechsel stehen und gleitet an seinen neuen Platz
  const fx = (k: number) => (k === 3 ? 0.5 : 0.3);
  const fy = (k: number) => (k === 2 ? 0.62 : 0.55);
  const pk = stage > 0 && s.progress < 1 ? stage - 1 : stage;
  const cx = body.x + body.w * (fx(pk) + (fx(stage) - fx(pk)) * tm.enter);
  const cy = body.y + body.h * (fy(pk) + (fy(stage) - fy(pk)) * tm.enter);
  const anchors: Partial<Record<ArrowAnchor, Pt>> = {};

  if (stage === 0 || stage === 1) {
    drawRing(v, cx, cy, R, { circle: true });
    anchors.pi = ringPoint(cx, cy, R * 0.58, 0);
    const chain = stage === 0 ? reagentChain(rx.id) : null;
    const el = stage === 1 ? electrophileChain(rx.id) : null;
    const items = chain ? chain.items : el!.items;
    const w = chainWidth(v, items, size);
    const x0 = Math.min(body.x + body.w - w - 12, cx + R * 1.9);
    const y0 = cy - R * 0.35;
    const geo = drawChain(v, items, x0, y0, size);
    if (chain) {
      anchors.XX = geo.bonds[0]!;
      const t = geo.atoms[chain.target]!;
      anchors.cat = { x: t.x, y: t.y - size * 0.75 };
      if (rx.id === 'nitro') label(v, v.tr('mNitroPre'), x0, y0 + size * 1.7, { size: 11.5, color: v.th.muted });
    } else if (el) {
      const a = geo.atoms[el.center]!;
      anchors.E = { x: a.x, y: a.y - size * 0.5 };
      // Annäherung: gestrichelte Linie zum π-System
      g.save();
      g.strokeStyle = withAlpha(v.th.series[0]!, 0.7);
      g.setLineDash([4, 5]);
      g.lineWidth = 1.4;
      g.beginPath();
      g.moveTo(x0 - 6, y0);
      g.lineTo(cx + R * 1.05, cy - R * 0.2);
      g.stroke();
      g.restore();
      const sp = spectatorText(rx.id, stage);
      if (sp) label(v, sp, x0, y0 + size * 1.9, { size: size * 0.8, color: v.th.muted });
    }
  } else if (stage === 2) {
    // π-Komplex: Elektrophil über dem Ring, locker an die π-Wolke gebunden
    drawRing(v, cx, cy, R, { circle: true });
    g.save();
    const grad = g.createRadialGradient(cx, cy, R * 0.2, cx, cy, R * 1.05);
    grad.addColorStop(0, withAlpha(v.th.series[0]!, 0));
    grad.addColorStop(0.7, withAlpha(v.th.series[0]!, 0.16));
    grad.addColorStop(1, withAlpha(v.th.series[0]!, 0));
    g.fillStyle = grad;
    g.beginPath();
    g.arc(cx, cy, R * 1.05, 0, Math.PI * 2);
    g.fill();
    g.restore();
    const el = electrophileChain(rx.id);
    const w = chainWidth(v, el.items, size);
    const ex = cx + R * 0.9;
    const ey = cy - R * 1.55;
    const geo = drawChain(v, el.items, ex - w / 2, ey, size);
    const a = geo.atoms[el.center]!;
    anchors.E = { x: a.x - size * 0.2, y: a.y + size * 0.45 };
    anchors.pi = ringPoint(cx, cy, R * 0.58, 0.4);
    g.save();
    g.strokeStyle = withAlpha(v.th.series[0]!, 0.8);
    g.setLineDash([3, 4]);
    g.lineWidth = 1.3;
    g.beginPath();
    g.moveTo(a.x, a.y + size * 0.6);
    g.lineTo(cx + R * 0.15, cy - R * 0.4);
    g.stroke();
    g.restore();
    // umbrochen und in der Karte gehalten (am Handy ist die Zeile breiter als der Platz um den Ring)
    const noteW = Math.min(body.w - 16, 300);
    const half = noteW / 2;
    const noteX = Math.max(body.x + 8 + half, Math.min(body.x + body.w - 8 - half, cx));
    wrap(v, v.tr('mPiNote'), noteW, 11.5).forEach((ln, i) => label(v, ln, noteX, cy + R * 1.45 + i * 16, { size: 11.5, align: 'center', color: v.th.muted }));
    const sp = spectatorText(rx.id, stage);
    if (sp) label(v, sp, Math.min(body.x + body.w - 10 - measure(v, sp, size * 0.8), ex + w / 2 + 14), ey, { size: size * 0.8, color: v.th.muted });
  } else if (stage === 3) {
    const sg = drawSigmaRing(v, cx, cy, R, { group: groupText(rx), horseshoe: true, size, hColor: v.th.series[0] });
    anchors.H = { x: sg.H.x - size * 0.3, y: sg.H.y - size * 0.2 };
    anchors.CH = sg.CH;
    anchors.ring = { x: sg.top.x - R * 0.12, y: sg.top.y + R * 0.38 };
    const base = baseChain(rx.id);
    const bw = chainWidth(v, base, size);
    const bx = Math.max(body.x + 10, sg.H.x - bw - R * 1.2);
    const by = sg.H.y - R * 0.25;
    const geo = drawChain(v, base, bx, by, size);
    anchors.baseLp = geo.lonePairs[`${geo.atoms.length - 1}r`] ?? { x: bx + bw, y: by };
    label(v, v.tr('mSp3', { h: attackedHybrid(stage) === 'sp3' ? 'sp³' : 'sp²' }), sg.top.x + R * 0.95, sg.top.y + R * 0.15, { size: 11.5, color: v.th.series[0], halo: true });
    if (rx.id === 'nitro') label(v, '+ H_{3}O⁺ + HSO_{4}⁻', bx, by + size * 2.2, { size: size * 0.8, color: v.th.muted });
  } else {
    // Produkte
    drawRing(v, cx, cy, R, { circle: true, subs: [groupText(rx), null, null, null, null, null], subSize: size });
    const bp = byproductChain(rx.id);
    const bw = chainWidth(v, bp.items, size);
    const bx = Math.min(body.x + body.w - bw - 12, cx + R * 1.9);
    drawChain(v, bp.items, bx, cy - R * 0.3, size);
    label(v, bp.after, bx, cy - R * 0.3 + size * 1.9, { size: size * 0.85, color: v.th.series[2], weight: 600 });
    label(v, loc(v, rx.product), cx, cy + R * 1.45, { size: 12, align: 'center', color: v.th.muted });
  }

  // Pfeile
  const arrows = stepArrows(stage);
  const drawn: { spec: ArrowSpec; from: Pt; to: Pt }[] = [];
  arrows.forEach((a) => {
    const from = anchors[a.from];
    const to = anchors[a.to];
    if (from && to) drawn.push({ spec: a, from, to });
  });
  const grow = v.still ? 1 : tm.grow;
  const flow = v.still || s.progress >= 1 ? undefined : tm.flow;
  drawn.forEach((d, i) => {
    const local = Math.max(0, Math.min(1, grow * drawn.length - i));
    if (local <= 0.02) return;
    const sel = s.selectedArrow === i;
    const color = sel ? v.th.series[3]! : v.th.series[1]!;
    if (flow !== undefined && flow > 0 && flow < 1) drawGlow(g, d.to.x, d.to.y, size * 1.6, color, Math.sin(Math.PI * flow), s.time ?? 0);
    drawGrowingArrow(g, { from: d.from, to: d.to, color, lineWidth: sel ? 2.6 : 2, bend: stage === 3 && i === 1 ? -0.5 : 0.45, head: 9, grow: local, flow, glow: flow !== undefined ? 0.7 : 0 });
    const mid = { x: (d.from.x + d.to.x) / 2, y: (d.from.y + d.to.y) / 2 };
    v.hit(`arr-${i}`, { x: mid.x - 22, y: mid.y - 22, w: 44, h: 44 }, loc(v, d.spec.text));
  });
  if (s.wrong && !s.simple) {
    const w = wrongArrow(stage);
    const from = w ? anchors[w.from] : undefined;
    const to = w ? anchors[w.to] : undefined;
    if (w && from && to) {
      const off = { x: -size * 2.4, y: size * 0.2 };
      const f = { x: from.x + off.x, y: from.y + off.y };
      const t = { x: to.x + off.x, y: to.y + off.y };
      g.save();
      g.setLineDash([5, 4]);
      drawElectronArrow(g, { from: f, to: t, color: v.th.series[3]!, lineWidth: 2, bend: 0.6, head: 9 });
      g.restore();
      const m = { x: (f.x + t.x) / 2, y: (f.y + t.y) / 2 - size * 0.9 };
      label(v, '✗', m.x, m.y, { size: 18, weight: 700, align: 'center', color: v.th.series[3], halo: true });
      v.hit('arr-wrong', { x: m.x - 20, y: m.y - 20, w: 40, h: 40 }, loc(v, w.text));
    }
  }
  g.restore();

  // Fußzeile: π-Elektronen im Ring
  if (!s.simple && s.numbers) {
    label(v, v.tr('mPiCount', { n: ringPiElectrons(stage), h: attackedHybrid(stage) === 'sp3' ? 'sp³' : 'sp²' }), c.x + 16, c.y + c.h - 14, { size: 11.5, color: v.th.muted });
  }
}

function drawSide(v: View, c: Rect, rx: Reaction, s: MechState): void {
  const accent = v.th.series[0]!;
  card(v, c, accent);
  let y = cardTitle(v, c, v.tr('mSteps'), accent);
  const x0 = c.x + 14;
  const w = c.w - 28;
  // Schrittliste; auf dem Handy als Reihe von Nummern mit dem Namen des aktuellen Schritts (spart Höhe für den Erklärtext)
  const compact = c.w < 480;
  if (compact) {
    const bw = Math.min(56, (w - 4 * 6) / 5);
    STEP_IDS.forEach((id, i) => {
      const active = i === s.stage;
      const rr = { x: x0 + i * (bw + 6), y, w: bw, h: 28 };
      v.g.save();
      v.g.fillStyle = active ? withAlpha(accent, v.th.dark ? 0.3 : 0.16) : withAlpha(v.th.text, v.th.dark ? 0.08 : 0.05);
      roundRect(v.g, rr.x, rr.y, rr.w, rr.h, 6);
      v.g.fill();
      if (active) {
        v.g.strokeStyle = accent;
        v.g.lineWidth = 1.6;
        v.g.stroke();
      }
      v.g.restore();
      label(v, `${i + 1}`, rr.x + rr.w / 2, rr.y + rr.h / 2, { size: 13, weight: 700, align: 'center', color: active ? accent : v.th.muted });
      v.hit(`st-${i}`, rr, `${i + 1}: ${v.tr(`step_${id}`)}`);
    });
    y += 28 + 6;
    if (s.progress < 1) {
      v.g.save();
      v.g.fillStyle = accent;
      roundRect(v.g, x0 + s.stage * (bw + 6), y - 4, bw * Math.max(0, Math.min(1, s.progress)), 2.5, 1.25);
      v.g.fill();
      v.g.restore();
    }
    label(v, `${s.stage + 1}/${STEP_IDS.length} · ${v.tr(`step_${STEP_IDS[s.stage]}`)}`, x0, y + 9, { size: 13, weight: 650 });
    y += 22;
  } else {
    // Schrittliste
    const rowH = c.h < 380 ? 22 : 25;
    drawProcessThread(v.g, c.x + 6, y, rowH, STEP_IDS.length, s.stage, s.progress, v.th.series[1]!, withAlpha(v.th.text, 0.12));
    STEP_IDS.forEach((id, i) => {
      const active = i === s.stage;
      const rr = { x: x0 - 4, y: y, w: w + 8, h: rowH };
      if (active) {
        v.g.save();
        v.g.fillStyle = withAlpha(accent, v.th.dark ? 0.2 : 0.1);
        roundRect(v.g, rr.x, rr.y, rr.w, rr.h, 6);
        v.g.fill();
        v.g.restore();
      }
      if (active && s.progress < 1) {
        // Fortschritt im aktuellen Schritt
        v.g.save();
        v.g.fillStyle = accent;
        roundRect(v.g, rr.x + 4, rr.y + rr.h - 3, (rr.w - 8) * Math.max(0, Math.min(1, s.progress)), 2.5, 1.25);
        v.g.fill();
        v.g.restore();
      }
      label(v, `${i + 1}`, x0 + 8, y + rowH / 2, { size: 12.5, weight: 700, align: 'center', color: active ? accent : v.th.muted });
      label(v, v.tr(`step_${id}`), x0 + 22, y + rowH / 2, { size: 12.5, weight: active ? 650 : 400, color: active ? v.th.text : v.th.muted });
      v.hit(`st-${i}`, rr, `${i + 1}: ${v.tr(`step_${id}`)}`);
      y += rowH;
    });
  }
  y += 8;
  // Erklärung
  const vars = { E: equationText(rx.electrophile), cat: equationText(rx.catalyst), base: equationText(rx.base), p: loc(v, rx.product), by: equationText(rx.byproduct) };
  const lines = Math.max(3, Math.floor((c.y + c.h - y - (compact ? 120 : 150)) / 18));
  const text = s.stage === 3 && s.resonance && !s.simple ? v.tr('mGfText') : v.tr(`mx_${STEP_IDS[s.stage]}`, vars);
  y += paragraph(v, text, x0, y, w, { size: 13, maxLines: Math.min(11, lines) }) + 8;
  // angetippter Pfeil
  const arrows = stepArrows(s.stage);
  const sel = s.selectedArrow !== null ? arrows[s.selectedArrow] : null;
  if (sel) {
    y += paragraph(v, `↷ ${loc(v, sel.text)}`, x0, y, w, { size: 12.5, color: v.th.series[3], maxLines: 3, weight: 600 }) + 6;
  } else if (s.wrong && !s.simple && wrongArrow(s.stage)) {
    y += paragraph(v, `✗ ${loc(v, wrongArrow(s.stage)!.text)}`, x0, y, w, { size: 12.5, color: v.th.series[3], maxLines: 3, weight: 600 }) + 6;
  }
  // Gleichung des Schritts mit Bilanz
  if (y < c.y + c.h - 60) {
    const eq = s.stage === 0 ? rx.formation : s.stage === 4 ? rx.overall : stageEquation(rx, s.stage);
    const ok = equationBalanced(eq);
    label(v, v.tr(s.stage === 0 ? 'mEqFormation' : s.stage === 4 ? 'mEqOverall' : 'mEqStep'), x0, y + 6, { size: 11.5, color: v.th.muted });
    // Kein Platz neben der Überschrift: Bilanz in einer eigenen Zeile
    const head = v.tr(s.stage === 0 ? 'mEqFormation' : s.stage === 4 ? 'mEqOverall' : 'mEqStep');
    const bal = v.tr(ok ? 'balanced' : 'unbalanced');
    if (measure(v, head, 11.5) + measure(v, bal, 11.5) + 12 > w) y += 16;
    label(v, bal, x0 + w, y + 6, { size: 11.5, align: 'right', color: ok ? v.th.series[2] : v.th.series[3] });
    y += 20;
    // Umlagerung (π- → σ-Komplex): links und rechts dieselben Teilchen, dann nur einmal nennen
    const sides = eq.split('->').map((side) => side.trim());
    const shown = sides.length === 2 && sides[0] === sides[1] ? sides[0]! : eq;
    y += paragraph(v, equationText(shown), x0, y, w, { size: 13, weight: 600, maxLines: 2 }) + 6;
  }
  if (!s.simple && y < c.y + c.h - 50) {
    label(v, loc(v, rx.conditions), x0, y + 6, { size: 11.5, color: v.th.muted });
    y += 20;
    paragraph(v, loc(v, rx.note), x0, y, w, { size: 11.5, color: v.th.muted, maxLines: Math.max(1, Math.min(6, Math.floor((c.y + c.h - y - 8) / 16))) });
  }
}
