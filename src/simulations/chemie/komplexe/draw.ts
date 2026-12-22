/**
 * Zeichnen der Komplexe als drehbares Kugel-Stab-Modell: Zentralion,
 * Donoratome, äußere Atome der Liganden, Chelatbrücken (en, EDTA),
 * koordinative Bindungen (wahlweise als Pfeil vom Elektronenpaar zum
 * Zentralion) und das Koordinationspolyeder.
 */
import { withAlpha } from '../../../sim-core';
import { atomColor, ballRadius, drawIon, drawSphere, drawSphereShadow, drawWaterMolecule, labelColorOn, type AtomColors, type ChemTheme } from '../../../sim-core/chem';
import { angleDeg, donorAtoms, EDTA_LINKS, LIGANDS, perpendiculars, rotate, type Complex, type LigandId, type V3 } from './model';

export interface ModelOptions {
  cx: number;
  cy: number;
  /** Pixel je Modelleinheit (Abstand Zentralion–Donoratom) */
  u: number;
  yaw: number;
  pitch: number;
  colors: AtomColors;
  theme: ChemTheme;
  /** Koordinative Bindung als Pfeil vom freien Elektronenpaar zum Zentralion */
  dative: boolean;
  /** Koordinationspolyeder (Kanten zwischen benachbarten Donoratomen) */
  polyhedron: boolean;
  /** Elementsymbole auf die Kugeln schreiben */
  labels?: boolean;
  /** Ligand-Teilchen hervorheben (Index), z. B. ein Chelatring */
  highlight?: number | null;
  /** Ladung des Zentralions am Zentralion anzeigen */
  oxLabel?: string;
  edge: string;
}

interface Atom3 {
  p: V3;
  symbol: string;
  /** Radius in Modelleinheiten */
  r: number;
  particle: number;
  donor: boolean;
  metal?: boolean;
}

interface Bond3 {
  a: number;
  b: number;
  order: 1 | 2 | 3;
  dative?: boolean;
  particle: number;
}

/**
 * Radius der Kugeln (Modelleinheiten): 0,75 · Kugelradius des Kerns
 * (`ballRadius`), damit alle Chemie-Simulationen dieselben Größenverhältnisse zeigen.
 */
export const atomRadius = (symbol: string): number => 0.75 * ballRadius(symbol);
const METAL_R = 0.3;

/** Startdrehung des Modells; 25° Neigung, damit sich beim Drehen keine zwei Cl-Kugeln im [CoCl₄]²⁻ überdecken (Test) */
export const YAW0 = 0.55;
export const PITCH0 = 0.44;

const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const mul = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k];
const unit = (a: V3): V3 => {
  const n = Math.hypot(a[0], a[1], a[2]) || 1;
  return [a[0] / n, a[1] / n, a[2] / n];
};

/** Äußere Atome eines einzähnigen Liganden (relativ zur Lage des Donoratoms) */
function outerAtoms(id: LigandId, donor: V3, dir: V3): { p: V3; symbol: string; order: 1 | 2 | 3; from: 'donor' | 'prev' }[] {
  const [u1, u2] = perpendiculars(dir);
  const at = (radial: number, a: number, spread: number): V3 =>
    add(donor, add(mul(dir, radial), add(mul(u1, Math.cos(a) * spread), mul(u2, Math.sin(a) * spread))));
  switch (id) {
    case 'h2o':
      return [
        { p: at(0.2, 0, 0.27), symbol: 'H', order: 1, from: 'donor' },
        { p: at(0.2, Math.PI, 0.27), symbol: 'H', order: 1, from: 'donor' },
      ];
    case 'nh3':
      return [0, 1, 2].map((k) => ({ p: at(0.17, (k * 2 * Math.PI) / 3 + 0.3, 0.3), symbol: 'H', order: 1 as const, from: 'donor' as const }));
    case 'oh':
      return [{ p: at(0.26, 0, 0.14), symbol: 'H', order: 1, from: 'donor' }];
    case 'cn':
      return [{ p: at(0.42, 0, 0), symbol: 'N', order: 3, from: 'donor' }];
    case 'co':
      return [{ p: at(0.42, 0, 0), symbol: 'O', order: 3, from: 'donor' }];
    case 'scn':
      return [
        { p: at(0.4, 0, 0), symbol: 'C', order: 2, from: 'donor' },
        { p: at(0.86, 0, 0), symbol: 'S', order: 2, from: 'prev' },
      ];
    default:
      return [];
  }
}

/** Atome und Bindungen des Komplexes im Modellraum */
export function buildModel(c: Complex): { atoms: Atom3[]; bonds: Bond3[] } {
  const atoms: Atom3[] = [{ p: [0, 0, 0], symbol: c.metal, r: METAL_R, particle: -1, donor: false, metal: true }];
  const bonds: Bond3[] = [];
  const donors = donorAtoms(c);
  const donorIndex: number[] = [];
  for (const d of donors) {
    const p = mul(d.dir, d.r);
    atoms.push({ p, symbol: d.symbol, r: atomRadius(d.symbol), particle: d.particle, donor: true });
    const i = atoms.length - 1;
    donorIndex.push(i);
    bonds.push({ a: 0, b: i, order: 1, dative: true, particle: d.particle });
    if (LIGANDS[d.ligand].donors.length === 1) {
      let prev = i;
      for (const o of outerAtoms(d.ligand, p, d.dir)) {
        atoms.push({ p: o.p, symbol: o.symbol, r: atomRadius(o.symbol), particle: d.particle, donor: false });
        const j = atoms.length - 1;
        bonds.push({ a: o.from === 'donor' ? i : prev, b: j, order: o.order, particle: d.particle });
        prev = j;
      }
    }
  }
  // Brücken der mehrzähnigen Liganden: je zwei C-Atome zwischen zwei Donoratomen
  const bridge = (ia: number, ib: number, particle: number) => {
    const a = atoms[ia]!.p;
    const b = atoms[ib]!.p;
    const c1 = mul(unit(add(mul(a, 0.68), mul(b, 0.32))), 1.36);
    const c2 = mul(unit(add(mul(a, 0.32), mul(b, 0.68))), 1.36);
    atoms.push({ p: c1, symbol: 'C', r: atomRadius('C'), particle, donor: false });
    const k1 = atoms.length - 1;
    atoms.push({ p: c2, symbol: 'C', r: atomRadius('C'), particle, donor: false });
    const k2 = atoms.length - 1;
    bonds.push({ a: ia, b: k1, order: 1, particle }, { a: k1, b: k2, order: 1, particle }, { a: k2, b: ib, order: 1, particle });
  };
  const byParticle = new Map<number, number[]>();
  donors.forEach((d, k) => {
    if (LIGANDS[d.ligand].donors.length > 1) byParticle.set(d.particle, [...(byParticle.get(d.particle) ?? []), donorIndex[k]!]);
  });
  for (const [particle, idx] of byParticle) {
    const lig = donors.find((d) => d.particle === particle)!.ligand;
    if (lig === 'edta') for (const [x, y] of EDTA_LINKS) bridge(idx[x]!, idx[y]!, particle);
    else bridge(idx[0]!, idx[1]!, particle);
  }
  return { atoms, bonds };
}

/** Kanten des Koordinationspolyeders: benachbarte Donoratome */
export function polyhedronEdges(c: Complex): [V3, V3][] {
  const d = donorAtoms(c).map((a) => mul(a.dir, a.r));
  if (d.length < 3) return [];
  const out: [V3, V3][] = [];
  for (let i = 0; i < d.length; i++)
    for (let j = i + 1; j < d.length; j++) {
      const ang = angleDeg(d[i]!, d[j]!);
      if (ang < 120) out.push([d[i]!, d[j]!]);
    }
  return out;
}

/** Projektion mit leichter Perspektive; z > 0 = zum Betrachter */
export function project(p: V3, o: Pick<ModelOptions, 'cx' | 'cy' | 'u' | 'yaw' | 'pitch'>): { x: number; y: number; z: number; s: number } {
  const r = rotate(p, o.yaw, o.pitch);
  const s = 1 / (1 - r[2] * 0.1);
  return { x: o.cx + r[0] * o.u * s, y: o.cy - r[1] * o.u * s, z: r[2], s };
}

/** Pfeilspitze bei (x, y) in Richtung (dx, dy) */
function arrowHead(g: CanvasRenderingContext2D, x: number, y: number, dx: number, dy: number, size: number): void {
  const n = Math.hypot(dx, dy) || 1;
  const ux = dx / n;
  const uy = dy / n;
  g.beginPath();
  g.moveTo(x, y);
  g.lineTo(x - ux * size - uy * size * 0.5, y - uy * size + ux * size * 0.5);
  g.lineTo(x - ux * size + uy * size * 0.5, y - uy * size - ux * size * 0.5);
  g.closePath();
  g.fill();
}

/** Komplex als Kugel-Stab-Modell zeichnen */
export function drawComplex(g: CanvasRenderingContext2D, c: Complex, o: ModelOptions): void {
  const t = o.theme;
  const { atoms, bonds } = buildModel(c);
  const proj = atoms.map((a) => project(a.p, o));
  const bondColor = withAlpha(t.text, t.dark ? 0.55 : 0.45);
  const dativeColor = t.series[0]!;

  type Item = { z: number; draw: () => void };
  const items: Item[] = [];

  // Polyeder zuerst (hinten), halb durchsichtig
  if (o.polyhedron) {
    for (const [a, b] of polyhedronEdges(c)) {
      const pa = project(a, o);
      const pb = project(b, o);
      items.push({
        z: (pa.z + pb.z) / 2 - 0.05,
        draw: () => {
          g.save();
          g.strokeStyle = o.edge;
          g.lineWidth = 1.4;
          g.setLineDash([5, 4]);
          g.beginPath();
          g.moveTo(pa.x, pa.y);
          g.lineTo(pb.x, pb.y);
          g.stroke();
          g.restore();
        },
      });
    }
  }

  for (const b of bonds) {
    const pa = proj[b.a]!;
    const pb = proj[b.b]!;
    const ra = atoms[b.a]!.r * o.u * pa.s;
    const rb = atoms[b.b]!.r * o.u * pb.s;
    const dim = o.highlight !== undefined && o.highlight !== null && b.particle !== o.highlight;
    items.push({
      z: (pa.z + pb.z) / 2 - 0.01,
      draw: () => {
        const dx = pb.x - pa.x;
        const dy = pb.y - pa.y;
        const len = Math.hypot(dx, dy) || 1;
        const ux = dx / len;
        const uy = dy / len;
        g.save();
        if (dim) g.globalAlpha = 0.3;
        if (b.dative && o.dative) {
          // Pfeil vom Donoratom (b) zum Zentralion (a)
          const x1 = pb.x - ux * rb;
          const y1 = pb.y - uy * rb;
          const x0 = pa.x + ux * (ra + 3);
          const y0 = pa.y + uy * (ra + 3);
          g.strokeStyle = dativeColor;
          g.fillStyle = dativeColor;
          g.lineWidth = Math.max(2, o.u * 0.035);
          g.beginPath();
          g.moveTo(x1, y1);
          g.lineTo(x0 + ux * 6, y0 + uy * 6);
          g.stroke();
          arrowHead(g, x0, y0, -ux, -uy, Math.max(7, o.u * 0.09));
          // freies Elektronenpaar am Donoratom, zum Zentralion gerichtet
          const ex = pb.x - ux * (rb + 5);
          const ey = pb.y - uy * (rb + 5);
          g.fillStyle = t.text;
          for (const s of [-1, 1]) {
            g.beginPath();
            g.arc(ex - uy * 3.2 * s, ey + ux * 3.2 * s, 1.9, 0, Math.PI * 2);
            g.fill();
          }
        } else {
          const w = b.dative ? Math.max(2.2, o.u * 0.04) : Math.max(1.6, o.u * 0.03);
          g.strokeStyle = b.dative ? withAlpha(dativeColor, 0.85) : bondColor;
          g.lineWidth = w;
          g.lineCap = 'round';
          const offs = b.order === 1 ? [0] : b.order === 2 ? [-1, 1] : [-1.6, 0, 1.6];
          for (const k of offs) {
            const ox = -uy * k * w * 1.2;
            const oy = ux * k * w * 1.2;
            g.beginPath();
            g.moveTo(pa.x + ox, pa.y + oy);
            g.lineTo(pb.x + ox, pb.y + oy);
            g.stroke();
          }
        }
        g.restore();
      },
    });
  }

  atoms.forEach((a, i) => {
    const p = proj[i]!;
    const r = a.r * o.u * p.s;
    const dim = o.highlight !== undefined && o.highlight !== null && !a.metal && a.particle !== o.highlight;
    items.push({
      z: p.z,
      draw: () => {
        const color = atomColor(o.colors, a.symbol);
        if (a.metal) drawSphereShadow(g, p.x, p.y, r, t.dark);
        drawSphere(g, p.x, p.y, r, color, { dark: t.dark, alpha: dim ? 0.3 : 1 });
        if ((o.labels ?? true) && r >= 8.5) {
          g.save();
          if (dim) g.globalAlpha = 0.35;
          const size = Math.max(8, Math.min(r * (a.symbol.length > 1 ? 0.75 : 0.9), 22));
          g.font = `700 ${size}px ${t.font}`;
          g.textAlign = 'center';
          g.textBaseline = 'middle';
          g.fillStyle = labelColorOn(color, t);
          const centerY = p.y + size * 0.05;
          const halfWidth = g.measureText(a.symbol).width / 2;
          const covered = proj.some((front, j) => {
            if (front.z <= p.z) return false;
            const radius = atoms[j]!.r * o.u * front.s;
            const dx = Math.max(0, Math.abs(front.x - p.x) - halfWidth);
            const dy = Math.max(0, Math.abs(front.y - centerY) - size / 2);
            return dx * dx + dy * dy < radius * radius;
          });
          if (!covered) g.fillText(a.symbol, p.x, centerY);
          g.restore();
        }
        if (a.metal && o.oxLabel) {
          g.save();
          g.font = `700 ${Math.max(11, r * 0.42)}px ${t.font}`;
          g.textAlign = 'left';
          g.textBaseline = 'middle';
          g.fillStyle = t.text;
          // freieste der vier Ecken um das Zentralion (weg von den Bindungsrichtungen)
          const dirs = bonds.filter((b) => b.a === 0).map((b) => Math.atan2(proj[b.b]!.y - p.y, proj[b.b]!.x - p.x));
          const free = (ang: number) => Math.min(Infinity, ...dirs.map((d) => Math.abs(Math.atan2(Math.sin(ang - d), Math.cos(ang - d)))));
          const corners: [number, number][] = [[1, -1], [-1, -1], [1, 1], [-1, 1]];
          const [sx, sy] = corners.reduce((best, cn) => (free(Math.atan2(cn[1], cn[0])) > free(Math.atan2(best[1], best[0])) + 0.05 ? cn : best), corners[0]!);
          g.textAlign = sx > 0 ? 'left' : 'right';
          g.fillText(o.oxLabel, p.x + sx * r * 0.72, p.y + sy * r * 0.82);
          g.restore();
        }
      },
    });
  });

  items.sort((a, b) => a.z - b.z);
  for (const it of items) it.draw();
}

/** Größte Ausdehnung des Modells (Modelleinheiten), um es in einen Bereich einzupassen */
export function modelExtent(c: Complex): number {
  let m = 0.5;
  for (const a of buildModel(c).atoms) m = Math.max(m, Math.hypot(...a.p) + a.r);
  return m;
}

/**
 * Kleines 2D-Schema eines Komplexes (für die Teilchen-Ansicht beim
 * Ligandenaustausch): Zentralion mit `total` Plätzen, davon `bound` mit dem
 * neuen Liganden besetzt.
 */
export function drawSchematic(
  g: CanvasRenderingContext2D,
  o: { x: number; y: number; r: number; metal: string; total: number; bound: number; ligandLabel: string; waterLabel: string; theme: ChemTheme; colors: AtomColors; ligandColor: string; boundSlots?: number; charge?: number },
): void {
  const t = o.theme;
  const slots = o.boundSlots ?? 1;
  const n = o.total;
  for (let k = 0; k < n; k++) {
    const a = -Math.PI / 2 + (k * 2 * Math.PI) / n;
    const x = o.x + Math.cos(a) * o.r;
    const y = o.y + Math.sin(a) * o.r;
    const isNew = k < o.bound * slots;
    g.save();
    g.strokeStyle = withAlpha(isNew ? o.ligandColor : t.muted, 0.8);
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(o.x + Math.cos(a) * o.r * 0.32, o.y + Math.sin(a) * o.r * 0.32);
    g.lineTo(o.x + Math.cos(a) * o.r * 0.7, o.y + Math.sin(a) * o.r * 0.7);
    g.stroke();
    g.restore();
    const rr = o.r * 0.3;
    if (isNew) {
      drawSphere(g, x, y, rr, o.ligandColor, { dark: t.dark });
      g.save();
      g.font = `700 ${Math.max(8, rr * 0.62)}px ${t.font}`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillStyle = labelColorOn(o.ligandColor, t);
      g.fillText(o.ligandLabel, x, y + 0.5);
      g.restore();
    } else {
      // Aqua-Ligand: Wassermolekül, O zum Zentralion, H nach außen
      drawWaterMolecule(g, { x: x - Math.cos(a) * rr * 0.28, y: y - Math.sin(a) * rr * 0.28, radius: rr * 0.82, angle: a, colors: o.colors, theme: t, shadow: true });
    }
  }
  // Chelatbrücken: benachbarte Plätze eines mehrzähnigen Liganden verbinden
  if (slots > 1)
    for (let k = 0; k < o.bound; k++) {
      const a1 = -Math.PI / 2 + (k * slots * 2 * Math.PI) / n;
      const a2 = -Math.PI / 2 + ((k * slots + 1) * 2 * Math.PI) / n;
      g.save();
      g.strokeStyle = o.ligandColor;
      g.lineWidth = 3;
      g.beginPath();
      g.arc(o.x, o.y, o.r * 1.38, a1 + 0.1, a2 - 0.1);
      g.stroke();
      g.restore();
    }
  drawIon(g, { ion: o.metal, charge: o.charge ?? 0, x: o.x, y: o.y, radius: o.r * 0.38, colors: o.colors, theme: t, label: true });
}
