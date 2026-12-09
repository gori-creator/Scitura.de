/**
 * Strukturformeln zeichnen: Atome als Symbole (Gruppen wie CH₃, C₆H₅, COOCH₃
 * verkürzt), Einfach- und Doppelbindungen, Radikalpunkte, neue und gebrochene
 * Bindungen, Initiatorbruchstücke und Halbpfeile (Kern `drawElectronArrow`).
 */
import { roundRect, withAlpha } from '../../../sim-core';
import { drawGlow, drawGrowingArrow, drawRadicalDot } from '../../../sim-core/chem';
import { label, type View } from './common';
import type { MArrow, MAtom, MBond } from './model';

/** Ziffern tiefstellen: „C6H5“ → „C₆H₅“ */
export function subDigits(s: string): string {
  return s.replace(/(\d)/g, (d) => '₀₁₂₃₄₅₆₇₈₉'[Number(d)]!);
}

/** Formel einer Summenformel zum Anzeigen (Ziffern tiefgestellt, Koeffizienten bleiben) */
export function formulaText(eq: string): string {
  return eq
    .split(' ')
    .map((tok) => (tok === '->' ? '→' : /^\d+$/.test(tok) ? tok : subDigits(tok)))
    .join(' ');
}

export interface Placement {
  /** linke Kante der Zeichnung (px) für x = x0 */
  x: number;
  /** Mitte (px) für y = 0 */
  y: number;
  /** Bindungslänge (px) */
  s: number;
  /** kleinstes x in Bindungslängen (verschiebt die Zeichnung) */
  x0: number;
}

export interface StructureStyle {
  size: number;
  /** Farbe der Radikalpunkte und Halbpfeile */
  accent: string;
  /** Farbe für neu gebildete Bindungen */
  fresh: string;
  /** Farbe des Initiatorbruchstücks */
  initiator: string;
  /** Pfeile zeigen */
  arrows: boolean;
  /** Abspielen: gezeichneter Anteil der Pfeile (0 … 1) und Elektronenfluss (0 … 1) */
  grow?: number;
  flow?: number;
  /** laufende Zeit in s (Pulsieren) */
  time?: number;
}

/** Ausdehnung einer Struktur in Bindungslängen */
export function structureExtent(atoms: readonly MAtom[]): { minX: number; maxX: number; minY: number; maxY: number } {
  return {
    minX: Math.min(...atoms.map((a) => a.x)),
    maxX: Math.max(...atoms.map((a) => a.x)),
    minY: Math.min(...atoms.map((a) => a.y)),
    maxY: Math.max(...atoms.map((a) => a.y)),
  };
}

/** Passt eine Struktur in ein Rechteck (Breite w, Höhe h); liefert die Platzierung */
export function fitStructure(atoms: readonly MAtom[], x: number, y: number, w: number, h: number, maxS = 54): Placement {
  const e = structureExtent(atoms);
  const s = Math.min(maxS, w / (e.maxX - e.minX + 1.4), h / (e.maxY - e.minY + 1.2));
  const width = (e.maxX - e.minX) * s;
  return { x: x + (w - width) / 2, y: y + h / 2 - ((e.maxY + e.minY) / 2) * s, s, x0: e.minX };
}

export function atomPos(p: Placement, a: MAtom): { x: number; y: number } {
  return { x: p.x + (a.x - p.x0) * p.s, y: p.y + a.y * p.s };
}

/** Halbe Breite eines Atomsymbols, damit Bindungen davor enden */
function gap(v: View, a: MAtom, size: number): number {
  if (a.label === '~') return 0;
  v.g.font = `600 ${size}px ${v.th.font}`;
  const w = v.g.measureText(subDigits(a.label)).width;
  return Math.max(size * 0.45, Math.min(w / 2 + 3, size * 0.75));
}

export function drawStructure(v: View, atoms: readonly MAtom[], bonds: readonly MBond[], arrows: readonly MArrow[], p: Placement, st: StructureStyle): void {
  const g = v.g;
  const pos = atoms.map((a) => atomPos(p, a));
  // Initiatorbruchstücke hinterlegen
  const ini = atoms.map((a, i) => (a.initiator ? i : -1)).filter((i) => i >= 0);
  if (ini.length) {
    // zusammenhängende Gruppen (über Bindungen)
    const groups: number[][] = [];
    const seen = new Set<number>();
    for (const i of ini) {
      if (seen.has(i)) continue;
      const grp: number[] = [];
      const stack = [i];
      while (stack.length) {
        const k = stack.pop()!;
        if (seen.has(k)) continue;
        seen.add(k);
        grp.push(k);
        for (const b of bonds) {
          if (b.state === 'break') continue;
          const o = b.a === k ? b.b : b.b === k ? b.a : -1;
          if (o >= 0 && atoms[o]!.initiator && !seen.has(o)) stack.push(o);
        }
      }
      groups.push(grp);
    }
    for (const grp of groups) {
      const xs = grp.map((k) => pos[k]!.x);
      const ys = grp.map((k) => pos[k]!.y);
      const pad = st.size * 0.85;
      g.save();
      g.fillStyle = withAlpha(st.initiator, v.th.dark ? 0.22 : 0.14);
      roundRect(g, Math.min(...xs) - pad, Math.min(...ys) - pad, Math.max(...xs) - Math.min(...xs) + 2 * pad, Math.max(...ys) - Math.min(...ys) + 2 * pad, 8);
      g.fill();
      g.restore();
    }
  }
  // Bindungen
  for (const b of bonds) {
    const A = pos[b.a]!;
    const B = pos[b.b]!;
    const d = Math.hypot(B.x - A.x, B.y - A.y) || 1;
    const ux = (B.x - A.x) / d;
    const uy = (B.y - A.y) / d;
    const ga = gap(v, atoms[b.a]!, st.size);
    const gb = gap(v, atoms[b.b]!, st.size);
    const x1 = A.x + ux * ga;
    const y1 = A.y + uy * ga;
    const x2 = B.x - ux * gb;
    const y2 = B.y - uy * gb;
    g.save();
    g.strokeStyle = b.state === 'new' ? st.fresh : v.th.text;
    g.lineWidth = b.state === 'new' ? 2.6 : 1.8;
    g.lineCap = 'round';
    if (b.state === 'break') g.setLineDash([4, 3]);
    const line = (o: number) => {
      g.beginPath();
      g.moveTo(x1 - uy * o, y1 + ux * o);
      g.lineTo(x2 - uy * o, y2 + ux * o);
      g.stroke();
    };
    if (b.order === 2) {
      line(-3);
      // π-Bindung (die zweite Linie) in Akzentfarbe, wenn sie gleich bricht
      if (b.state === 'break') g.strokeStyle = st.accent;
      line(3);
    } else line(0);
    g.restore();
  }
  // Atome
  atoms.forEach((a, i) => {
    const P = pos[i]!;
    if (a.label === '~') {
      // Kette geht weiter: Wellenlinie
      g.save();
      g.strokeStyle = v.th.muted;
      g.lineWidth = 1.6;
      g.beginPath();
      for (let k = 0; k <= 12; k++) {
        const yy = P.y - st.size * 0.8 + (k / 12) * st.size * 1.6;
        const xx = P.x + Math.sin(k * 1.4) * 3;
        if (k === 0) g.moveTo(xx, yy);
        else g.lineTo(xx, yy);
      }
      g.stroke();
      g.restore();
      return;
    }
    const isC = a.label === 'C';
    label(v, subDigits(a.label), P.x, P.y, { size: isC ? st.size : st.size * 0.86, weight: isC ? 650 : 500, align: 'center', color: a.label === 'H' ? v.th.muted : v.th.text, halo: true });
    if (a.radical) {
      // Radikalpunkt rechts oben, gut sichtbar
      drawRadicalDot(g, P.x + st.size * 0.55, P.y - st.size * 0.55, -Math.PI / 4, st.size * 0.22, st.accent);
    }
  });
  if (!st.arrows) return;
  // Halbpfeile
  const point = (q: MArrow['from'] | MArrow['to']): { x: number; y: number } => {
    if ('atom' in q) {
      const P = pos[q.atom]!;
      return { x: P.x + st.size * 0.55, y: P.y - st.size * 0.75 };
    }
    const [a, b] = 'bond' in q ? q.bond : q.between;
    const A = pos[a]!;
    const B = pos[b]!;
    const off = 'bond' in q ? -st.size * 0.35 : -st.size * 0.2;
    return { x: (A.x + B.x) / 2, y: (A.y + B.y) / 2 + off };
  };
  // Halbpfeile wachsen nacheinander, dann wandert je ein Elektron
  arrows.forEach((ar, i) => {
    const local = Math.max(0, Math.min(1, (st.grow ?? 1) * arrows.length - i));
    if (local <= 0) return;
    const to = point(ar.to);
    if (st.flow !== undefined && st.flow > 0 && st.flow < 1) drawGlow(g, to.x, to.y, st.size * 2, st.accent, Math.sin(Math.PI * st.flow), st.time ?? 0);
    drawGrowingArrow(g, { from: point(ar.from), to, kind: 'single', bend: ar.bend, color: st.accent, lineWidth: 1.8, head: 9, grow: local, flow: st.flow, glow: st.flow !== undefined ? 0.7 : 0 });
  });
}
