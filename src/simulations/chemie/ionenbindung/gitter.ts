/**
 * Ansicht „Gitter“: würfelförmiger Ausschnitt aus dem Natriumchlorid-Gitter,
 * drehbar (Parallelprojektion, nach Tiefe sortiert). Kugelmodell mit
 * Ionenradien im richtigen Verhältnis oder Linienmodell mit kleinen Kugeln.
 * Ein angetipptes Ion zeigt seine sechs Nachbarn; „Schicht verschieben“ lässt
 * die oberste Lage um einen Ionenabstand gleiten – gleich geladene Ionen liegen
 * übereinander, stoßen sich ab, der Kristall bricht.
 */

import { subText, withAlpha } from '../../../sim-core';
import { drawSphere } from '../../../sim-core/chem';
import { latticeIons, layerContacts, neighbours, project, SUBSTANCE_COLORS, UNIT_CELL, type LatticeIon } from './model';
import { arrow, card, ionColors, linesCard, pillWidth, roleColors, solidPill, type Box, type CardLine, type Lang, type Theme } from './util';

export interface LatticeSceneOptions {
  box: Box;
  theme: Theme;
  lang: Lang;
  narrow: boolean;
  /** Ionen je Kante */
  size: number;
  /** Drehwinkel um die senkrechte Achse (rad) und Neigung */
  yaw: number;
  pitch: number;
  /** Kugelmodell (true) oder Linienmodell */
  spheres: boolean;
  cell: boolean;
  /** ausgewähltes Ion (Index) oder −1 */
  selected: number;
  /** Verschiebung der obersten Lage 0 … 1 und Abheben 0 … 1 */
  shift: number;
  lift: number;
  time: number;
  hide: boolean;
  adv: boolean;
  /** Foto eines Steinsalzkristalls (optional) */
  photo: CanvasImageSource | null;
}

export interface LatticeHits {
  ions: { index: number; x: number; y: number; r: number; depth: number; q: 1 | -1 }[];
}

/** Ionenradien (pm) für das Kugelmodell: Na⁺ 102, Cl⁻ 181 (Shannon); Abstand 283 pm. */
export const RADIUS_NA = 102;
export const RADIUS_CL = 181;
export const SPACING = RADIUS_NA + RADIUS_CL;

interface Placed {
  index: number;
  ion: LatticeIon;
  x: number;
  y: number;
  depth: number;
  r: number;
}

/** Ionen im Bild (Mittelpunkt, Radius, Tiefe; größere Tiefe = näher) – hinten zuerst. */
export function placeIons(o: Pick<LatticeSceneOptions, 'size' | 'yaw' | 'pitch' | 'spheres' | 'shift' | 'lift'>, cx: number, cy: number, scale: number): Placed[] {
  const n = o.size;
  const ions = latticeIons(n, 0);
  const c = (n - 1) / 2;
  const out: Placed[] = ions.map((ion, index) => {
    const top = ion.k === n - 1;
    const p = project({ x: ion.i - c + (top ? o.shift : 0) - o.shift / 2, y: ion.j - c, z: ion.k - c + (top ? o.lift * 0.9 : 0) - o.lift * 0.45 }, o.yaw, o.pitch);
    const rPm = ion.q > 0 ? RADIUS_NA : RADIUS_CL;
    const r = o.spheres ? (rPm / SPACING) * scale : (ion.q > 0 ? 0.14 : 0.2) * scale;
    return { index, ion, x: cx + p.x * scale, y: cy + p.y * scale, depth: p.depth, r };
  });
  return out.sort((a, b) => a.depth - b.depth);
}

/**
 * Maßstab, bei dem der Ausschnitt in jeder Drehung in die Fläche passt: Radius
 * der umhüllenden Kugel (halbe Raumdiagonale plus Verschiebung plus Ionenradius).
 */
export function latticeScale(n: number, shift: number, lift: number, spheres: boolean, w: number, h: number): number {
  const c = (n - 1) / 2;
  const R = Math.hypot(c + shift / 2, c, c + lift * 0.45) + (spheres ? RADIUS_CL / SPACING : 0.2);
  return Math.min(w, h) / (2 * R);
}

export function drawLatticeScene(g: CanvasRenderingContext2D, o: LatticeSceneOptions): LatticeHits {
  const b = o.box;
  if (o.narrow) {
    const lh = b.h * 0.6;
    const hits = drawLattice(g, { x: b.x, y: b.y, w: b.w, h: lh }, o);
    drawInfo(g, { x: b.x, y: b.y + lh + 10, w: b.w, h: b.h - lh - 10 }, o);
    return hits;
  }
  const iw = b.w * 0.32;
  const hits = drawLattice(g, { x: b.x, y: b.y, w: b.w - iw - 12, h: b.h }, o);
  const ph = Math.min(b.h * 0.3, iw * 0.7);
  drawInfo(g, { x: b.x + b.w - iw, y: b.y, w: iw, h: b.h - ph - 10 }, o);
  drawPhoto(g, { x: b.x + b.w - iw, y: b.y + b.h - ph, w: iw, h: ph }, o);
  return hits;
}

function drawLattice(g: CanvasRenderingContext2D, b: Box, o: LatticeSceneOptions): LatticeHits {
  const t = o.theme;
  const de = o.lang === 'de';
  const ic = ionColors(t);
  const rc = roleColors(t);
  card(g, t, b);
  const n = o.size;
  const cx = b.x + b.w / 2;
  const cy = b.y + b.h / 2 + 8;
  const scale = latticeScale(n, o.shift, o.lift, o.spheres, b.w - 30, b.h - 64);
  const placed = placeIons(o, cx, cy, scale);
  const sel = placed.find((p) => p.index === o.selected) ?? null;
  const ionsRaw = latticeIons(n, 0);
  const near = sel ? new Set(neighbours(ionsRaw, sel.index)) : new Set<number>();
  const byIndex = new Map(placed.map((p) => [p.index, p]));

  // Linienmodell: Verbindungen zwischen Nachbarn
  if (!o.spheres) {
    g.save();
    g.strokeStyle = withAlpha(t.muted, 0.45);
    g.lineWidth = 1.3;
    ionsRaw.forEach((a, ia) => {
      for (const ib of neighbours(ionsRaw, ia)) {
        if (ib < ia) continue;
        const shifted = (a.k === n - 1) !== (ionsRaw[ib]!.k === n - 1);
        if (shifted && (o.shift > 0.01 || o.lift > 0.01)) continue;
        const pa = byIndex.get(ia)!;
        const pb = byIndex.get(ib)!;
        g.beginPath();
        g.moveTo(pa.x, pa.y);
        g.lineTo(pb.x, pb.y);
        g.stroke();
      }
    });
    g.restore();
  }

  // Elementarzelle: Würfel über 2 Abstände (ab Größe 3)
  if (o.cell && n >= 3) {
    const c = (n - 1) / 2;
    const corners: { x: number; y: number }[] = [];
    for (const i of [0, 2])
      for (const j of [0, 2])
        for (const k of [0, 2]) {
          const p = project({ x: i - c, y: j - c, z: k - c }, o.yaw, o.pitch);
          corners.push({ x: cx + p.x * scale, y: cy + p.y * scale });
        }
    const edges = [
      [0, 1],
      [0, 2],
      [0, 4],
      [1, 3],
      [1, 5],
      [2, 3],
      [2, 6],
      [3, 7],
      [4, 5],
      [4, 6],
      [5, 7],
      [6, 7],
    ];
    g.save();
    g.strokeStyle = withAlpha(rc.accent, 0.85);
    g.lineWidth = 2;
    g.setLineDash([7, 5]);
    for (const [a, c2] of edges) {
      g.beginPath();
      g.moveTo(corners[a!]!.x, corners[a!]!.y);
      g.lineTo(corners[c2!]!.x, corners[c2!]!.y);
      g.stroke();
    }
    g.restore();
  }

  const hits: LatticeHits = { ions: [] };
  const dim = sel !== null;
  // Auswahl: abgeblendete Ionen zuerst, das ausgewählte Ion und seine Nachbarn darüber
  const marked = (p: Placed) => (sel !== null && p.index === sel.index) || near.has(p.index);
  const order = dim ? [...placed.filter((p) => !marked(p)), ...placed.filter(marked)] : placed;
  for (const p of order) {
    const isSel = sel && p.index === sel.index;
    const isNear = near.has(p.index);
    const col = p.ion.q > 0 ? ic.cation : ic.anion;
    const alpha = dim && !isSel && !isNear ? 0.2 : 1;
    drawSphere(g, p.x, p.y, p.r, col, { dark: t.dark, alpha });
    if (isSel || isNear) {
      g.save();
      g.strokeStyle = isSel ? t.text : rc.accent;
      g.lineWidth = isSel ? 3 : 2;
      g.beginPath();
      g.arc(p.x, p.y, p.r + 2, 0, Math.PI * 2);
      g.stroke();
      g.restore();
    }
    if (p.r > 11 && (!dim || isSel || isNear)) subText(g, p.ion.q > 0 ? '+' : '−', p.x, p.y + 1, { size: Math.min(16, p.r * 0.7), family: t.font, weight: 800, color: '#fff' });
    hits.ions.push({ index: p.index, x: p.x, y: p.y, r: Math.max(p.r, 9), depth: p.depth, q: p.ion.q });
  }
  // Nachbarn: Linien vom ausgewählten Ion
  if (sel) {
    g.save();
    g.strokeStyle = withAlpha(t.text, 0.75);
    g.lineWidth = 2;
    for (const k of near) {
      const q = byIndex.get(k)!;
      g.beginPath();
      g.moveTo(sel.x, sel.y);
      g.lineTo(q.x, q.y);
      g.stroke();
    }
    g.restore();
    solidPill(g, t, `${sel.ion.q > 0 ? 'Na⁺' : 'Cl⁻'}: ${o.hide ? '?' : near.size} ${de ? 'Nachbarn' : 'neighbours'}`, sel.x, sel.y - sel.r - 16, t.text, 12);
  }
  // Abstoßung nach dem Verschieben
  if (o.shift > 0.95) {
    const repel = placed.filter((p) => p.ion.k === n - 1);
    let k = 0;
    for (const a of repel) {
      if (k++ % 2 === 1 || a.depth < 0) continue;
      const x = a.x;
      const y = a.y + a.r + 4;
      arrow(g, x, y + 6, x, y - 8 - o.lift * 6, rc.warn, 2, 7);
    }
  }
  subText(g, de ? 'Na⁺ ' : 'Na⁺ ', b.x + 18, b.y + 24, { size: 13, family: t.font, weight: 800, color: ic.cation, align: 'left' });
  subText(g, 'Cl⁻', b.x + 52, b.y + 24, { size: 13, family: t.font, weight: 800, color: ic.anion, align: 'left' });
  if (o.shift > 0.05) {
    const txt = o.shift > 0.95 ? (de ? 'gleich geladene Ionen übereinander – Abstoßung!' : 'like charges on top of each other – repulsion!') : de ? 'Schicht gleitet …' : 'layer slides …';
    solidPill(g, t, txt, b.x + b.w / 2, b.y + b.h - 18, o.shift > 0.95 ? rc.warn : t.muted, 12);
  } else if (!o.narrow)
    subText(g, de ? 'Ion antippen: Nachbarn zeigen' : 'Tap an ion: show neighbours', b.x + b.w - 16, b.y + 24, { size: 11.5, family: t.font, weight: 600, color: t.muted, align: 'right' });
  return hits;
}

function drawInfo(g: CanvasRenderingContext2D, b: Box, o: LatticeSceneOptions): void {
  const t = o.theme;
  const de = o.lang === 'de';
  const rc = roleColors(t);
  const lines: CardLine[] = [];
  const h = (x: string) => (o.hide ? '?' : x);
  lines.push({ text: de ? 'Aufbau' : 'Structure', head: true });
  lines.push({
    text: de
      ? 'Na⁺ und Cl⁻ wechseln sich in allen drei Richtungen ab. Jedes Ion zieht alle entgegengesetzt geladenen Nachbarn an – es gibt keine einzelnen NaCl-Moleküle.'
      : 'Na⁺ and Cl⁻ alternate in all three directions. Each ion attracts all oppositely charged neighbours – there are no single NaCl molecules.',
  });
  lines.push({ text: de ? `Koordinationszahl: ${h('6')} (jedes Ion hat ${h('6')} Nachbarn)` : `Coordination number: ${h('6')} (each ion has ${h('6')} neighbours)`, bold: true });
  lines.push({ text: de ? `Abstand Na⁺–Cl⁻: ${RADIUS_NA} + ${RADIUS_CL} = ${h(String(SPACING))} pm` : `Distance Na⁺–Cl⁻: ${RADIUS_NA} + ${RADIUS_CL} = ${h(String(SPACING))} pm` });
  const count = o.size ** 3;
  const na = Math.ceil(count / 2);
  lines.push({ text: de ? `Ausschnitt: ${count} Ionen (${na} Na⁺, ${count - na} Cl⁻)` : `Section: ${count} ions (${na} Na⁺, ${count - na} Cl⁻)`, head: true });
  if (o.adv && o.cell) {
    lines.push({ text: de ? 'Elementarzelle' : 'Unit cell', head: true });
    lines.push({
      text: de
        ? `Na⁺: 8 Ecken · ⅛ + 6 Flächen · ½ = ${h(String(UNIT_CELL.cation))}; Cl⁻: 12 Kanten · ¼ + 1 Mitte = ${h(String(UNIT_CELL.anion))}`
        : `Na⁺: 8 corners · ⅛ + 6 faces · ½ = ${h(String(UNIT_CELL.cation))}; Cl⁻: 12 edges · ¼ + 1 centre = ${h(String(UNIT_CELL.anion))}`,
    });
  }
  if (o.shift > 0.05) {
    const c = layerContacts(o.size, o.shift > 0.5 ? 1 : 0);
    lines.push({ text: de ? 'Verschobene Schicht' : 'Shifted layer', head: true });
    lines.push({
      text: de
        ? `Kontakte zur Lage darunter: ${c.attract} anziehend, ${c.repel} abstoßend. ${c.repel > 0 ? 'Die Lagen stoßen sich ab: Das Salz ist spröde und bricht.' : ''}`
        : `Contacts with the layer below: ${c.attract} attracting, ${c.repel} repelling. ${c.repel > 0 ? 'The layers repel: the salt is brittle and breaks.' : ''}`,
      color: c.repel > 0 ? rc.warn : undefined,
    });
  }
  linesCard(g, t, b, de ? 'Natriumchlorid-Gitter' : 'Sodium chloride lattice', lines, rc.accent, o.narrow ? 12.5 : 13.5);
}

function drawPhoto(g: CanvasRenderingContext2D, b: Box, o: LatticeSceneOptions): void {
  const t = o.theme;
  card(g, t, b);
  // Bildunterschrift kürzer, wenn die lange nicht in die Karte passt
  const longCap = o.lang === 'de' ? 'Steinsalz: würfelförmige Kristalle' : 'Rock salt: cube-shaped crystals';
  const caption = pillWidth(g, t, longCap, 10.5) <= b.w - 12 ? longCap : o.lang === 'de' ? 'Steinsalz-Kristalle' : 'Rock salt crystals';
  if (o.photo) {
    const img = o.photo as unknown as { width: number; height: number };
    const s = Math.min((b.w - 16) / img.width, (b.h - 16) / img.height);
    const w = img.width * s;
    const h = img.height * s;
    const x = b.x + (b.w - w) / 2;
    const y = b.y + (b.h - h) / 2;
    g.drawImage(o.photo, x, y, w, h);
    solidPill(g, t, caption, x + w / 2, y + h - 14, t.text, 10.5);
    return;
  }
  // Ersatzgrafik: drei Würfel in Schrägansicht
  const unit = Math.min(b.w / 7, b.h / 4.2);
  const cubes = [
    { x: b.x + b.w * 0.34, y: b.y + b.h * 0.62, s: unit * 1.3 },
    { x: b.x + b.w * 0.6, y: b.y + b.h * 0.66, s: unit * 0.9 },
    { x: b.x + b.w * 0.5, y: b.y + b.h * 0.42, s: unit * 0.75 },
  ];
  for (const c of cubes) drawCube(g, t, c.x, c.y, c.s);
  solidPill(g, t, caption, b.x + b.w / 2, b.y + b.h - 14, t.text, 10.5);
}

/** Würfel in Schrägansicht (Kristall), Mittelpunkt der Vorderseite unten bei (x, y). */
export function drawCube(g: CanvasRenderingContext2D, t: Theme, x: number, y: number, s: number): void {
  const d = s * 0.45;
  const faces: { pts: [number, number][]; shade: number }[] = [
    {
      pts: [
        [x - s / 2, y],
        [x + s / 2, y],
        [x + s / 2, y - s],
        [x - s / 2, y - s],
      ],
      shade: 0,
    },
    {
      pts: [
        [x - s / 2, y - s],
        [x + s / 2, y - s],
        [x + s / 2 + d, y - s - d * 0.7],
        [x - s / 2 + d, y - s - d * 0.7],
      ],
      shade: 0.12,
    },
    {
      pts: [
        [x + s / 2, y],
        [x + s / 2 + d, y - d * 0.7],
        [x + s / 2 + d, y - s - d * 0.7],
        [x + s / 2, y - s],
      ],
      shade: 0.28,
    },
  ];
  g.save();
  for (const f of faces) {
    g.beginPath();
    f.pts.forEach(([px, py], i) => (i ? g.lineTo(px, py) : g.moveTo(px, py)));
    g.closePath();
    g.fillStyle = withAlpha(SUBSTANCE_COLORS.salt, t.dark ? 0.75 - f.shade : 1 - f.shade);
    g.fill();
    g.strokeStyle = withAlpha(t.text, 0.45);
    g.lineWidth = 1.2;
    g.stroke();
  }
  g.restore();
}

/** Vorderstes Ion an (x, y) oder null. */
export function ionAt(h: LatticeHits, x: number, y: number): number | null {
  let best: { index: number; depth: number } | null = null;
  for (const p of h.ions) {
    if (Math.hypot(x - p.x, y - p.y) <= p.r && (!best || p.depth > best.depth)) best = { index: p.index, depth: p.depth };
  }
  return best ? best.index : null;
}
