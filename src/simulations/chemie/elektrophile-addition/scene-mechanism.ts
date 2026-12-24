/**
 * Ansicht „Mechanismus“: Teilschritte der elektrophilen Addition mit
 * Valenzstrichformeln (oder Kugel-Stab), Elektronenpaar-Pfeilen,
 * Partialladungen, Teilgleichung mit Bilanz (Atome und Ladung) und einem
 * Energieprofil, in dem der aktuelle Schritt markiert ist. Dazu der
 * Vergleich Heterolyse/Homolyse.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import {
  drawDelta,
  drawElectronArrow,
  drawGlow,
  drawGrowingArrow,
  drawMolecule,
  drawPartialBond,
  drawReactionArrow,
  moleculeById,
  moleculeExtent,
  drawStepTimeline,
  mechTiming,
  moleculeLayout,
  type Molecule,
  type MoleculeStyle,
} from '../../../sim-core/chem';
import {
  card,
  cardTitle,
  diatomic,
  equationText,
  ethane12,
  ethyl,
  ethylCation,
  ethyloxonium,
  haloniumIon,
  ion,
  L,
  label,
  loc,
  paragraph,
  pill,
  vinylCation,
  vinylChloride,
  type Localized,
  type View,
} from './common';
import { additionProfile, ELECTROPHILE, INTERMEDIATE, mechanismSteps, NUCLEOPHILE, PRODUCT_NAME, profileIndexForStep, sideCharge, stepBalanced, type Reaction } from './model';
import { drawProfile, stageExplanation } from './profile';

export interface MechView {
  reaction: Reaction;
  step: number;
  style: MoleculeStyle;
  hetero: boolean;
  partial: boolean;
  numbers: boolean;
  simple: boolean;
  /** 0…1 Fortschritt der Animation des Schritts */
  progress: number;
  /** angetippte Stufe im Energieprofil */
  selected: number | null;
  /** laufende Zeit in s (Pulsieren) */
  time?: number;
}

/** Ein Teilchen in einer Gruppe (Lage relativ zum Gruppenursprung in Bindungslängen). */
interface Piece {
  mol: Molecule;
  ox?: number;
  oy?: number;
  rot?: number;
  /** Partialladungen an Atomen (Index → Vorzeichen) */
  deltas?: [number, 1 | -1][];
}

/** Gruppe = ein oder mehrere Teilchen, die zusammen stehen (π-Komplex). */
type Group = Piece[];

/** Ende eines Elektronenpfeils: Atom, Bindungsmitte oder freies Elektronenpaar (Atom, zum Ziel versetzt). */
type End = { g: number; p: number; atom: number } | { g: number; p: number; bond: [number, number] } | { g: number; p: number; pair: number };

interface StepScene {
  left: Group[];
  right: Group[];
  arrows: { from: End; to: End; bend?: number }[];
  /** gestrichelte Bindung zwischen Gruppe/Teilchen (π-Komplex) */
  dashed?: { from: End; to: End }[];
}

const VERT = -Math.PI / 2;

function ethene(): Molecule {
  return moleculeById('ethene')!;
}

/** Aufbau der Teilchen und Pfeile je Reaktion und Schritt. */
function sceneFor(r: Reaction, step: number): StepScene {
  const kind = mechanismSteps(r)[step]!.kind;
  // Reagenz senkrecht über der Doppelbindung (nahes Atom unten)
  const reagent = (m: Molecule, deltas: [number, 1 | -1][] | undefined, dist = 1.35): Piece => ({ mol: m, ox: 0.5, oy: -dist, rot: VERT, deltas });
  if (r === 'br2' || r === 'hbr' || r === 'hcl') {
    const sub = r === 'br2' ? diatomic('Br2') : r === 'hbr' ? diatomic('HBr') : diatomic('HCl');
    const base = r === 'hcl' ? moleculeById('ethyne')! : ethene();
    const nucleophile = r === 'hcl' ? ion('Cl-') : ion('Br-');
    const inter = r === 'br2' ? haloniumIon('Br') : r === 'hbr' ? ethylCation() : vinylCation();
    const product = r === 'br2' ? ethane12('Br', 'Br') : r === 'hbr' ? ethyl('Br') : vinylChloride();
    const complex: Group = [{ mol: base }, reagent(sub, [[0, 1], [1, -1]])];
    if (kind === 'polar') {
      return {
        left: [[{ mol: base }], [{ mol: sub, rot: VERT }]],
        right: [complex],
        arrows: [],
        dashed: [{ from: { g: 0, p: 0, bond: [0, 1] }, to: { g: 0, p: 1, atom: 0 } }],
      };
    }
    if (kind === 'ion') {
      return {
        left: [complex],
        right: [[{ mol: inter }], [{ mol: nucleophile }]],
        arrows: [
          { from: { g: 0, p: 0, bond: [0, 1] }, to: { g: 0, p: 1, atom: 0 }, bend: -0.5 },
          { from: { g: 0, p: 1, bond: [0, 1] }, to: { g: 0, p: 1, atom: 1 }, bend: 0.7 },
        ],
        dashed: [{ from: { g: 0, p: 0, bond: [0, 1] }, to: { g: 0, p: 1, atom: 0 } }],
      };
    }
    if (kind === 'attack') {
      // Nucleophil von unten rechts (beim Bromonium-Ion: Rückseite, gegenüber vom Br)
      const nuc: Piece = { mol: nucleophile, ox: r === 'br2' ? 1.25 : 0.2, oy: r === 'br2' ? 1.5 : 1.7 };
      const arrows: StepScene['arrows'] = [{ from: { g: 0, p: 1, pair: 0 }, to: { g: 0, p: 0, atom: r === 'br2' ? 1 : 0 }, bend: 0.35 }];
      if (r === 'br2') arrows.push({ from: { g: 0, p: 0, bond: [1, 2] }, to: { g: 0, p: 0, atom: 2 }, bend: -0.6 });
      return { left: [[{ mol: inter }, nuc]], right: [[{ mol: product }]], arrows };
    }
    return { left: [[{ mol: base }], [{ mol: sub }]], right: [[{ mol: product }]], arrows: [] };
  }
  // Wasser mit Säure als Katalysator
  const water = moleculeById('water')!;
  const oxonium = moleculeById('oxonium')!;
  if (kind === 'ion') {
    return {
      left: [[{ mol: ethene() }, { mol: oxonium, ox: 0.5, oy: -1.75 }]],
      right: [[{ mol: ethylCation() }], [{ mol: water }]],
      arrows: [
        { from: { g: 0, p: 0, bond: [0, 1] }, to: { g: 0, p: 1, atom: 3 }, bend: -0.5 },
        { from: { g: 0, p: 1, bond: [0, 3] }, to: { g: 0, p: 1, atom: 0 }, bend: 0.8 },
      ],
    };
  }
  if (kind === 'attack') {
    return {
      left: [[{ mol: ethylCation() }, { mol: water, ox: -0.6, oy: 1.6 }]],
      right: [[{ mol: ethyloxonium() }]],
      arrows: [{ from: { g: 0, p: 1, pair: 0 }, to: { g: 0, p: 0, atom: 0 }, bend: -0.35 }],
    };
  }
  if (kind === 'deprot') {
    return {
      left: [[{ mol: ethyloxonium() }, { mol: water, ox: 2.9, oy: 1.6 }]],
      right: [[{ mol: moleculeById('ethanol')! }], [{ mol: oxonium }]],
      arrows: [
        { from: { g: 0, p: 1, pair: 0 }, to: { g: 0, p: 0, atom: 9 }, bend: 0.4 },
        { from: { g: 0, p: 0, bond: [2, 9] }, to: { g: 0, p: 0, atom: 2 }, bend: -0.7 },
      ],
    };
  }
  return { left: [[{ mol: ethene() }], [{ mol: water }]], right: [[{ mol: moleculeById('ethanol')! }]], arrows: [] };
}

interface Placed {
  piece: Piece;
  cx: number;
  cy: number;
  pos: { x: number; y: number; z: number }[];
}

/** Ausdehnung einer Gruppe in Bindungslängen. */
function groupExtent(gr: Group, style: MoleculeStyle): { minX: number; maxX: number; minY: number; maxY: number } {
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (const pc of gr) {
    const e = moleculeExtent(pc.mol, style);
    // gedreht: x und y tauschen (nur 0 oder −90°)
    const rotated = pc.rot ? { minX: e.minY, maxX: e.maxY, minY: -e.maxX, maxY: -e.minX } : e;
    const cx = (rotated.minX + rotated.maxX) / 2;
    const cy = (rotated.minY + rotated.maxY) / 2;
    const ex = (rotated.maxX - rotated.minX) / 2;
    const ey = (rotated.maxY - rotated.minY) / 2;
    const ox = (pc.ox ?? 0) + cx;
    const oy = (pc.oy ?? 0) + cy;
    minX = Math.min(minX, ox - ex);
    maxX = Math.max(maxX, ox + ex);
    minY = Math.min(minY, oy - ey);
    maxY = Math.max(maxY, oy + ey);
  }
  return { minX, maxX, minY, maxY };
}

/** Gruppen in einer Zeile anordnen (mit „+“ dazwischen); gibt die Lage aller Teilchen zurück. */
function placeRow(v: View, groups: Group[], x: number, cy: number, bond: number, style: MoleculeStyle, plusW: number): { placed: Placed[][]; width: number; plus: number[] } {
  const placed: Placed[][] = [];
  const plus: number[] = [];
  let cx = x;
  groups.forEach((gr, gi) => {
    const e = groupExtent(gr, style);
    const w = (e.maxX - e.minX) * bond;
    const midY = ((e.minY + e.maxY) / 2) * bond;
    const left = cx;
    const items: Placed[] = gr.map((pc) => {
      const ex = moleculeExtent(pc.mol, style);
      // Ursprung der Gruppe so, dass die Gruppe links bei `left` beginnt und senkrecht mittig steht
      const gx = left - e.minX * bond;
      const gy = cy - midY;
      // Mitte des Moleküls in eigenen Koordinaten
      const mcx = (ex.minX + ex.maxX) / 2;
      const mcy = (ex.minY + ex.maxY) / 2;
      const rc = pc.rot ? { x: mcy, y: -mcx } : { x: mcx, y: mcy };
      const pcx = gx + ((pc.ox ?? 0) + rc.x) * bond;
      const pcy = gy + ((pc.oy ?? 0) + rc.y) * bond;
      const pos = moleculeLayout(pc.mol, { style, cx: pcx, cy: pcy, bond, rotation: pc.rot ?? 0 });
      return { piece: pc, cx: pcx, cy: pcy, pos };
    });
    placed.push(items);
    cx += w;
    if (gi < groups.length - 1) {
      plus.push(cx + plusW / 2);
      cx += plusW;
    }
  });
  void v;
  return { placed, width: cx - x, plus };
}

/** Breite einer Zeile in Bindungslängen (ohne Pluszeichen). */
function rowUnits(groups: Group[], style: MoleculeStyle): { w: number; h: number } {
  let w = 0;
  let h = 0;
  for (const gr of groups) {
    const e = groupExtent(gr, style);
    w += e.maxX - e.minX;
    h = Math.max(h, e.maxY - e.minY);
  }
  return { w, h };
}

function endPoint(pl: Placed[][], e: End, toward?: { x: number; y: number }, bond = 30): { x: number; y: number } {
  const item = pl[e.g]![e.p]!;
  if ('atom' in e) return item.pos[e.atom]!;
  if ('bond' in e) {
    const a = item.pos[e.bond[0]]!;
    const b = item.pos[e.bond[1]]!;
    return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
  }
  const a = item.pos[e.pair]!;
  if (!toward) return a;
  const d = Math.hypot(toward.x - a.x, toward.y - a.y) || 1;
  return { x: a.x + ((toward.x - a.x) / d) * bond * 0.42, y: a.y + ((toward.y - a.y) / d) * bond * 0.42 };
}

function drawRow(v: View, placed: Placed[][], plus: number[], cy: number, bond: number, o: { style: MoleculeStyle; alpha: number; partial: boolean }): void {
  const g = v.g;
  g.save();
  g.globalAlpha = o.alpha;
  for (const items of placed) {
    for (const it of items) {
      drawMolecule(g, it.piece.mol, { style: o.style, cx: it.cx, cy: it.cy, bond, colors: v.colors, theme: v.th, rotation: it.piece.rot ?? 0, lonePairs: o.style === 'lewis', colorLabels: true });
      if (o.partial && it.piece.deltas) {
        for (const [ai, sign] of it.piece.deltas) {
          const p = it.pos[ai];
          if (p) drawDelta(g, p.x + bond * 0.55, p.y, sign, Math.max(11, bond * 0.36), v.th);
        }
      }
    }
  }
  for (const px of plus) label(v, '+', px, cy, { size: Math.max(16, bond * 0.6), align: 'center', weight: 500 });
  g.restore();
}

/** Ansage für Bildschirmleser: Reaktion, Schritt und Gleichung. */
export function mechanismAnnouncement(lang: 'de' | 'en', r: Reaction, step: number): string {
  const st = mechanismSteps(r)[Math.max(0, Math.min(3, step))]!;
  const eq = st.equation ? ` ${st.equation.replace(/->/g, '→')}.` : '';
  return `${st.title[lang]}.${eq} ${st.text[lang]}`;
}

const span01Local = (t: number, a: number, b: number) => Math.max(0, Math.min(1, (t - a) / (b - a)));

const STEP_SHORT: Record<string, Localized> = {
  polar: L('Polarisierung', 'polarisation'),
  ion: L('Zwischenstufe', 'intermediate'),
  attack: L('Angriff Nucleophil', 'nucleophile attacks'),
  deprot: L('H⁺-Abgabe', 'loss of H⁺'),
  sum: L('Summe', 'sum'),
};

/** Lage von Edukt- und Produktzeile eines Schritts in der Hauptkarte. */
function layoutScene(v: View, mainR: Rect, y: number, sc: StepScene, style: MoleculeStyle, eqH: number, textH: number, narrow: boolean) {
  const leftU = rowUnits(sc.left, style);
  const rightU = rowUnits(sc.right, style);
  const areaH = mainR.h - (y - mainR.y) - eqH - textH;
  const stacked = narrow || leftU.w + rightU.w > 9.5;
  const plusW = 26;
  const arrowW = 54;
  const usableW = mainR.w - 28;
  let bond: number;
  if (stacked) {
    const wBond = (usableW - plusW) / Math.max(leftU.w, rightU.w, 1);
    const hBond = (areaH - 40) / (leftU.h + rightU.h + 0.6);
    bond = Math.max(18, Math.min(52, wBond, hBond));
  } else {
    const wBond = (usableW - arrowW - plusW * 2) / Math.max(1, leftU.w + rightU.w);
    const hBond = (areaH - 18) / Math.max(1, leftU.h, rightU.h);
    bond = Math.max(18, Math.min(56, wBond, hBond));
  }
  const plusCount = (gs: Group[]) => Math.max(0, gs.length - 1) * plusW;
  let left: ReturnType<typeof placeRow>;
  let right: ReturnType<typeof placeRow>;
  let arrowPts: [number, number, number, number];
  if (stacked) {
    const lh = leftU.h * bond;
    const rh = rightU.h * bond;
    const gap = Math.max(34, (areaH - lh - rh) / 2);
    const ly = y + 6 + lh / 2;
    const ry = ly + lh / 2 + gap + rh / 2;
    const lw = leftU.w * bond + plusCount(sc.left);
    const rw = rightU.w * bond + plusCount(sc.right);
    left = placeRow(v, sc.left, mainR.x + (mainR.w - lw) / 2, ly, bond, style, plusW);
    right = placeRow(v, sc.right, mainR.x + (mainR.w - rw) / 2, ry, bond, style, plusW);
    const ax = mainR.x + mainR.w / 2;
    arrowPts = [ax, ly + lh / 2 + 6, ax, ry - rh / 2 - 6];
  } else {
    const lw = leftU.w * bond + plusCount(sc.left);
    const rw = rightU.w * bond + plusCount(sc.right);
    const total = lw + arrowW + rw;
    const x0 = mainR.x + (mainR.w - total) / 2;
    const cy = y + areaH / 2;
    left = placeRow(v, sc.left, x0, cy, bond, style, plusW);
    right = placeRow(v, sc.right, x0 + lw + arrowW, cy, bond, style, plusW);
    arrowPts = [x0 + lw + 8, cy, x0 + lw + arrowW - 8, cy];
  }
  return { left, right, arrowPts, bond, leftU, rightU, stacked };
}

export function drawMechanism(v: View, r: Rect, s: MechView): void {
  const g = v.g;
  // Schmal nach Seitenverhältnis: Bei 700 px Fenster ist die Fläche breit (≈ 610 × 370), gestapelt würde alles flachgedrückt
  const narrow = r.w < 520 || r.w / r.h < 1.1;
  const steps = mechanismSteps(s.reaction);
  const step = steps[Math.max(0, Math.min(steps.length - 1, s.step))]!;
  const pad = 10;

  // Schrittknöpfe
  const chipH = 30;
  const chipGap = 6;
  const chipW = Math.min(170, (r.w - pad * 2 - chipGap * 3) / 4);
  const chipRects: Rect[] = [];
  steps.forEach((st, i) => {
    const text = narrow ? `${i + 1}` : `${i + 1} ${loc(v, STEP_SHORT[st.kind]!)}`;
    const cr = { x: r.x + pad + i * (chipW + chipGap), y: r.y + 6, w: chipW, h: chipH };
    chipRects.push(cr);
    pill(v, `st${i}`, cr, i === 3 ? (narrow ? 'Σ' : loc(v, STEP_SHORT.sum!)) : text, { active: i === s.step });
  });
  drawStepTimeline(g, chipRects, s.step, s.progress, v.th.series[1]!, withAlpha(v.th.text, 0.1));

  const top = r.y + chipH + 16;
  const sideW = narrow ? r.w : Math.max(260, r.w * 0.34);
  const mainR: Rect = narrow ? { x: r.x, y: top, w: r.w, h: r.h * 0.6 } : { x: r.x, y: top, w: r.w - sideW - 12, h: r.h - (top - r.y) };
  const sideR: Rect = narrow ? { x: r.x, y: mainR.y + mainR.h + 10, w: r.w, h: r.y + r.h - (mainR.y + mainR.h + 10) } : { x: r.x + r.w - sideW, y: top, w: sideW, h: mainR.h };

  // Hauptkarte: Teilchen
  card(v, mainR);
  let y = cardTitle(v, mainR, `${loc(v, step.title)}`, v.th.series[0]);
  const sc = sceneFor(s.reaction, s.step);
  const style = s.style;
  const eqH = s.hetero && !s.simple ? (narrow ? 128 : 112) : 66;
  const textH = narrow ? 76 : 58;
  const progress = Math.max(0, Math.min(1, s.progress));
  const tm = mechTiming(progress);
  const time = s.time ?? 0;
  const { left, right, arrowPts, bond, leftU, rightU, stacked } = layoutScene(v, mainR, y, sc, style, eqH, textH, narrow);
  // Übergang: Die Produkte des vorigen Schritts gleiten an die Stelle der Edukte dieses Schritts
  let slide = { dx: 0, dy: 0, k: 1 };
  if (progress < 1 && s.step > 0 && step.kind !== 'sum') {
    const prev = layoutScene(v, mainR, y, sceneFor(s.reaction, s.step - 1), style, eqH, textH, narrow);
    const center = (pl: Placed[][]) => {
      const pts = pl.flat().flatMap((it) => it.pos);
      const xs = pts.map((q) => q.x);
      const ys = pts.map((q) => q.y);
      return { x: (Math.min(...xs) + Math.max(...xs)) / 2, y: (Math.min(...ys) + Math.max(...ys)) / 2 };
    };
    const from = center(prev.right.placed);
    const to = center(left.placed);
    const e = 1 - tm.enter;
    slide = { dx: (from.x - to.x) * e, dy: (from.y - to.y) * e, k: 1 + (prev.bond / bond - 1) * e };
    slide = { ...slide, dx: slide.dx + to.x * (1 - slide.k), dy: slide.dy + to.y * (1 - slide.k) };
  }

  // Edukte, gestrichelte Wechselwirkung, Pfeile
  g.save();
  g.setTransform(g.getTransform().translate(slide.dx, slide.dy).scale(slide.k));
  drawRow(v, left.placed, left.plus, stacked ? arrowPts[1] - 6 - (leftU.h * bond) / 2 : arrowPts[1], bond, { style, alpha: 1, partial: s.partial && step.kind !== 'sum' });
  for (const d of sc.dashed ?? []) {
    if (step.kind === 'polar') continue;
    const a = endPoint(left.placed, d.from);
    const b = endPoint(left.placed, d.to);
    drawPartialBond(g, a.x, a.y, b.x, b.y + bond * 0.25, v.th.muted, 1.4);
  }
  g.restore();
  // Elektronenpfeile wachsen entlang ihrer Kurve, dann fließen die Elektronen
  const flowing = progress < 1 ? tm.flow : undefined;
  sc.arrows.forEach((a, i) => {
    const local = Math.max(0, Math.min(1, tm.grow * sc.arrows.length - i));
    if (local <= 0) return;
    const toP = endPoint(left.placed, a.to);
    const fromP = endPoint(left.placed, a.from, toP, bond);
    if (flowing !== undefined && flowing > 0 && flowing < 1) drawGlow(g, toP.x, toP.y, bond * 0.9, v.th.series[1]!, Math.sin(Math.PI * flowing), time);
    drawGrowingArrow(g, { halo: v.th.bg, from: fromP, to: toP, kind: 'pair', bend: a.bend ?? 0.35, color: v.th.series[1]!, lineWidth: 2, head: 9, grow: local, flow: flowing, glow: flowing !== undefined ? 0.7 : 0 });
  });

  // Reaktionspfeil (zeichnet sich) und Produkte (blenden ein und gleiten aus dem Pfeil heraus)
  const showRight = tm.move;
  {
    const ra = progress < 1 ? span01Local(progress, 0.3, 0.6) : 1;
    const x2 = arrowPts[0] + (arrowPts[2] - arrowPts[0]) * ra;
    const y2 = arrowPts[1] + (arrowPts[3] - arrowPts[1]) * ra;
    g.save();
    g.globalAlpha = progress < 1 ? 0.35 + 0.65 * ra : 1;
    if (ra > 0.15) drawReactionArrow(g, arrowPts[0], arrowPts[1], x2, y2, { color: v.th.text, lineWidth: 1.8, theme: v.th });
    g.restore();
  }
  if (showRight > 0) {
    const shift = (1 - showRight) * 26;
    g.save();
    g.setTransform(g.getTransform().translate(stacked ? 0 : -shift, stacked ? -shift : 0));
    drawRow(v, right.placed, right.plus, stacked ? arrowPts[3] + 6 + (rightU.h * bond) / 2 : arrowPts[1], bond, { style, alpha: showRight, partial: s.partial && step.kind === 'polar' });
    g.restore();
    if (step.kind === 'polar') {
      for (const d of sc.dashed ?? []) {
        const a = endPoint(right.placed, d.from);
        const b = endPoint(right.placed, d.to);
        g.save();
        g.globalAlpha = showRight;
        drawPartialBond(g, a.x, a.y, b.x, b.y + bond * 0.25, v.th.muted, 1.4);
        g.restore();
      }
    }
  }

  // Gleichung mit Bilanz
  const eqY = mainR.y + mainR.h - eqH - textH + 6;
  g.save();
  g.strokeStyle = withAlpha(v.th.text, 0.12);
  g.beginPath();
  g.moveTo(mainR.x + 12, eqY - 4);
  g.lineTo(mainR.x + mainR.w - 12, eqY - 4);
  g.stroke();
  g.restore();
  if (step.equation) {
    label(v, equationText(step.equation), mainR.x + mainR.w / 2, eqY + 14, { size: narrow ? 14 : 16, align: 'center', weight: 600 });
    const ok = stepBalanced(step);
    const qL = sideCharge(step.equation, 'left');
    const qR = sideCharge(step.equation, 'right');
    const q = (n: number) => (n === 0 ? '0' : n > 0 ? `+${n}` : `−${-n}`);
    const bal = narrow ? v.tr('balanceShort', { ok: ok ? '✓' : '✗', l: q(qL), r: q(qR) }) : v.tr('balance', { ok: ok ? '✓' : '✗', l: q(qL), r: q(qR) });
    label(v, bal, mainR.x + mainR.w / 2, eqY + 36, { size: 12, align: 'center', color: ok ? v.th.series[2] : v.th.series[1] });
  } else {
    if (narrow) paragraph(v, v.tr('noEquation'), mainR.x + 14, eqY + 6, mainR.w - 28, { size: 12.5, color: v.th.muted, maxLines: 2 });
    else paragraph(v, v.tr('noEquation'), mainR.x + 14, eqY + 8, mainR.w - 28, { size: 13, color: v.th.muted, maxLines: 2 });
  }
  if (s.hetero && !s.simple) drawHeteroCompare(v, { x: mainR.x + 14, y: eqY + 48, w: mainR.w - 28, h: 44 }, narrow);
  paragraph(v, loc(v, step.text), mainR.x + 14, mainR.y + mainR.h - textH + 4, mainR.w - 28, { size: 12.5, maxLines: narrow ? 4 : 3 });

  // Seitenkarte: Profil und Steckbrief der Reaktion
  card(v, sideR);
  let sy = cardTitle(v, sideR, v.tr('profileTitle'), v.th.series[3]);
  const stages = additionProfile(s.reaction);
  const profH = Math.min(190, sideR.h * (narrow ? 0.5 : 0.48));
  drawProfile(v, { x: sideR.x + 8, y: sy, w: sideR.w - 16, h: profH }, {
    stages,
    highlight: profileIndexForStep(s.reaction, s.step),
    // beim Abspielen wandert die Markierung entlang der Kurve
    marker: progress < 1 && step.kind !== 'sum' ? (s.step > 0 ? profileIndexForStep(s.reaction, s.step - 1) : 0) + (profileIndexForStep(s.reaction, s.step) - (s.step > 0 ? profileIndexForStep(s.reaction, s.step - 1) : 0)) * tm.move : step.kind === 'sum' ? stages.length - 1 : profileIndexForStep(s.reaction, s.step),
    dH: s.numbers ? stages[stages.length - 1]!.energy : null,
    hitPrefix: 'pf',
    selected: s.selected,
    small: true,
  });
  sy += profH + 6;
  if (s.selected !== null && stages[s.selected]) {
    sy += paragraph(v, stageExplanation(v, stages, s.selected), sideR.x + 14, sy, sideR.w - 28, { size: 12, color: v.th.text, maxLines: 4 }) + 4;
  } else {
    label(v, v.tr('profileHint'), sideR.x + 14, sy + 8, { size: 11.5, color: v.th.muted });
    sy += 22;
  }
  const rows: [string, string][] = [
    [v.tr('electrophile'), ELECTROPHILE[s.reaction]],
    [v.tr('nucleophile'), NUCLEOPHILE[s.reaction]],
    [v.tr('intermediate'), loc(v, INTERMEDIATE[s.reaction])],
    [v.tr('product'), loc(v, PRODUCT_NAME[s.reaction])],
  ];
  const keyW = Math.min(118, sideR.w * 0.38);
  for (const [k, val] of rows) {
    if (sy + 20 > sideR.y + sideR.h - 6) break;
    label(v, k, sideR.x + 14, sy + 9, { size: 12, color: v.th.muted });
    const lines = paragraph(v, val, sideR.x + 14 + keyW, sy, sideR.w - 28 - keyW, { size: 12.5, weight: 600, maxLines: 2 });
    sy += Math.max(20, lines) + 3;
  }
  if (s.reaction === 'h2o' && sy + 34 < sideR.y + sideR.h) {
    paragraph(v, v.tr('catalystNote'), sideR.x + 14, sy + 2, sideR.w - 28, { size: 11.5, color: v.th.muted, maxLines: 3 });
  }
}

/** Kleiner Vergleich: Heterolyse (Vollpfeil, Ionen) gegen Homolyse (Halbpfeile, Radikale). */
function drawHeteroCompare(v: View, r: Rect, narrow: boolean): void {
  const g = v.g;
  const half = r.w / 2;
  const size = 13;
  const parts: [string, string, string, 'pair' | 'single'][] = [
    [v.tr('heterolysis'), 'Br–Br', 'Br⁺ + Br⁻', 'pair'],
    [v.tr('homolysis'), 'Br–Br', 'Br· + ·Br', 'single'],
  ];
  parts.forEach(([title, from, to, kind], i) => {
    const x = r.x + i * half;
    label(v, title, x + 4, r.y + 8, { size: 11.5, weight: 650, color: i === 0 ? v.th.series[0] : v.th.muted });
    label(v, from, x + 4, r.y + 30, { size });
    const fw = 44;
    drawReactionArrow(g, x + fw + 6, r.y + 30, x + fw + 30, r.y + 30, { color: v.th.text, lineWidth: 1.3, head: 7 });
    label(v, to, x + fw + 36, r.y + 30, { size });
    // Pfeil über der Bindung
    const bx = x + 4 + 18;
    if (kind === 'pair') drawElectronArrow(g, { from: { x: bx, y: r.y + 23 }, to: { x: bx + 14, y: r.y + 21 }, kind, bend: 0.9, color: v.th.series[1]!, lineWidth: 1.4, head: 6 });
    else {
      drawElectronArrow(g, { from: { x: bx, y: r.y + 23 }, to: { x: bx - 14, y: r.y + 21 }, kind, bend: -0.9, color: v.th.muted, lineWidth: 1.4, head: 6 });
      drawElectronArrow(g, { from: { x: bx, y: r.y + 23 }, to: { x: bx + 14, y: r.y + 21 }, kind, bend: 0.9, color: v.th.muted, lineWidth: 1.4, head: 6 });
    }
  });
  // Erklärung der Pfeile unter den beiden Spalten, damit sie keine Überschrift überdeckt
  paragraph(v, v.tr('heteroNote'), r.x + 4, r.y + 44, r.w - 8, { size: 11, color: v.th.muted, maxLines: narrow ? 2 : 1 });
}
