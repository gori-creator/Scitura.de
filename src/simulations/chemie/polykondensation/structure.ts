/**
 * Strukturformeln zeichnen: Atome und Gruppen als Symbole (C₆H₄, (CH₂)₄),
 * Einfach- und Doppelbindungen, brechende (gestrichelt) und neue Bindungen
 * (farbig), farbig hinterlegte funktionelle Gruppen, Verknüpfung und
 * abgespaltenes Wasser; offene Kettenenden als Wellenlinie.
 */
import { roundRect, withAlpha } from '../../../sim-core';
import { label, type View } from './common';
import type { MAtom, MBond, Tag } from './model';

/** Ziffern tiefstellen: „C6H4“ → „C₆H₄“ */
export function subDigits(s: string): string {
  return s.replace(/(\d)/g, (d) => '₀₁₂₃₄₅₆₇₈₉'[Number(d)]!);
}

/** Gleichung zum Anzeigen (Ziffern tiefgestellt, Koeffizienten bleiben) */
export function formulaText(eq: string): string {
  return eq
    .split(' ')
    .map((tok) => (tok === '->' ? '→' : /^\d+$/.test(tok) ? tok : subDigits(tok)))
    .join(' ');
}

export interface Placement {
  /** passt nicht in die Breite */
  /** senkrechte Bindungslänge (px) */
  sy?: number;
  over?: boolean;
  /** linke Kante der Zeichnung (px) für x = x0 */
  x: number;
  /** Mitte (px) für y = 0 */
  y: number;
  /** Bindungslänge (px) */
  s: number;
  /** kleinstes x in Bindungslängen */
  x0: number;
  /** Spalten der Zeichnung (x in Bindungslängen) mit ihrer Lage in px: Spalten mit breiten Beschriftungen rücken auseinander */
  cols: { x: number; px: number }[];
}

export interface StructureStyle {
  size: number;
  /** Farben der Markierungen */
  tags: Record<Tag, string>;
  /** Farbe neuer Bindungen */
  fresh: string;
  /** Markierungen zeigen */
  marks: boolean;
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

/** Breite eines Atomsymbols in px */
function textWidth(v: View, a: MAtom, size: number): number {
  v.g.font = `600 ${size}px ${v.th.font}`;
  return v.g.measureText(subDigits(a.label)).width;
}

/** Spalten (gleiches x) mit der halben Breite ihrer breitesten Beschriftung */
function columnsOf(v: View, atoms: readonly MAtom[], size: number): { x: number; half: number }[] {
  const byX = new Map<number, number>();
  for (const a of atoms) {
    const k = Math.round(a.x * 1000);
    byX.set(k, Math.max(byX.get(k) ?? 0, a.label === '~' ? 4 : textWidth(v, a, size) / 2 + 1));
  }
  return [...byX.entries()].sort((p, q) => p[0] - q[0]).map(([k, half]) => ({ x: k / 1000, half }));
}

/**
 * Passt eine Struktur in ein Rechteck; liefert die Platzierung. Breite Beschriftungen
 * (C₆H₄, (CH₂)₆) bekommen mehr Platz, damit die Bindungen sichtbar bleiben und sich
 * nichts überlappt; die Bindungslänge wird so gewählt, dass alles in die Breite passt.
 */
export function fitStructure(v: View, atoms: readonly MAtom[], x: number, y: number, w: number, h: number, maxS = 54, size = 11): Placement {
  const e = structureExtent(atoms);
  const cols = columnsOf(v, atoms, size);
  const layout = (s: number) => {
    const px = [0];
    for (let i = 1; i < cols.length; i++) px.push(px[i - 1]! + Math.max((cols[i]!.x - cols[i - 1]!.x) * s, cols[i]!.half + cols[i - 1]!.half + 13));
    return px;
  };
  const room = w - cols[0]!.half - cols[cols.length - 1]!.half - 4;
  let hi = Math.min(maxS, h / (e.maxY - e.minY + 1.2));
  let lo = 4;
  if (layout(hi)[cols.length - 1]! > room) {
    for (let k = 0; k < 24; k++) {
      const mid = (lo + hi) / 2;
      if (layout(mid)[cols.length - 1]! > room) hi = mid;
      else lo = mid;
    }
    hi = lo;
  }
  const s = hi;
  const px = layout(s);
  const width = px[px.length - 1]!;
  // over: selbst mit kleinster Bindungslänge breiter als der Platz (dann umbrechen)
  // senkrechte Bindungen (C=O) nicht kürzer als die Schrift, auch wenn die Breite die Bindungslänge drückt
  const sy = Math.max(s, Math.min(size * 1.45, h / (e.maxY - e.minY + 1.2)));
  return { over: width > room + 2, x: x + (w - width) / 2, y: y + h / 2 - ((e.maxY + e.minY) / 2) * sy, s, sy, x0: e.minX, cols: cols.map((c, i) => ({ x: c.x, px: px[i]! })) };
}

/** Lage einer x-Koordinate (Bindungslängen) in px; zwischen den Spalten wird gleichmäßig verteilt */
export function xPos(p: Placement, ax: number): number {
  const c = p.cols;
  if (ax <= c[0]!.x) return p.x + c[0]!.px + (ax - c[0]!.x) * p.s;
  for (let i = 1; i < c.length; i++) {
    if (ax <= c[i]!.x + 1e-6) return p.x + c[i - 1]!.px + ((ax - c[i - 1]!.x) / (c[i]!.x - c[i - 1]!.x)) * (c[i]!.px - c[i - 1]!.px);
  }
  const l = c[c.length - 1]!;
  return p.x + l.px + (ax - l.x) * p.s;
}

export function atomPos(p: Placement, a: MAtom): { x: number; y: number } {
  return { x: xPos(p, a.x), y: p.y + a.y * (p.sy ?? p.s) };
}

/** Abstand vom Atommittelpunkt, an dem eine Bindung endet (Richtung ux, uy) */
function gap(v: View, a: MAtom, size: number, ux: number): number {
  if (a.label === '~') return 0;
  const w = textWidth(v, a, size);
  // waagerechte Bindungen enden an der Textkante, senkrechte knapp über dem Text
  const horiz = Math.abs(ux);
  return Math.max(size * 0.5, horiz * (w / 2 + 3) + (1 - horiz) * size * 0.6);
}

/** Zusammenhängende Gruppen gleicher Markierung (über Bindungen) */
function tagGroups(atoms: readonly MAtom[], bonds: readonly MBond[]): { tag: Tag; members: number[] }[] {
  const seen = new Set<number>();
  const out: { tag: Tag; members: number[] }[] = [];
  atoms.forEach((a, i) => {
    if (!a.tag || seen.has(i)) return;
    const members: number[] = [];
    const stack = [i];
    while (stack.length) {
      const k = stack.pop()!;
      if (seen.has(k)) continue;
      seen.add(k);
      members.push(k);
      for (const b of bonds) {
        const o = b.a === k ? b.b : b.b === k ? b.a : -1;
        if (o >= 0 && atoms[o]!.tag === a.tag && !seen.has(o)) stack.push(o);
      }
    }
    out.push({ tag: a.tag, members });
  });
  return out;
}

export function drawStructure(v: View, atoms: readonly MAtom[], bonds: readonly MBond[], p: Placement, st: StructureStyle): void {
  const g = v.g;
  const pos = atoms.map((a) => atomPos(p, a));
  // Markierte Gruppen hinterlegen
  if (st.marks) {
    for (const grp of tagGroups(atoms, bonds)) {
      const xs = grp.members.map((k) => pos[k]!.x);
      const ys = grp.members.map((k) => pos[k]!.y);
      const wMax = Math.max(...grp.members.map((k) => textWidth(v, atoms[k]!, st.size)));
      const padX = Math.max(st.size * 0.75, wMax / 2 + 4);
      const padY = st.size * 0.8;
      g.save();
      g.fillStyle = withAlpha(st.tags[grp.tag], v.th.dark ? 0.24 : 0.16);
      g.strokeStyle = withAlpha(st.tags[grp.tag], 0.55);
      g.lineWidth = 1;
      roundRect(g, Math.min(...xs) - padX, Math.min(...ys) - padY, Math.max(...xs) - Math.min(...xs) + 2 * padX, Math.max(...ys) - Math.min(...ys) + 2 * padY, 8);
      g.fill();
      g.stroke();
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
    const ga = gap(v, atoms[b.a]!, st.size, ux);
    const gb = gap(v, atoms[b.b]!, st.size, ux);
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
    label(v, subDigits(a.label), P.x, P.y, { size: isC ? st.size : st.size * 0.9, weight: isC ? 650 : 550, align: 'center', color: a.label === 'H' ? v.th.muted : v.th.text, halo: true });
  });
}

/** Eckige Klammern mit Index n um eine Wiederholungseinheit (zwischen den Wellenlinien) */
export function drawBrackets(v: View, atoms: readonly MAtom[], p: Placement, size: number): void {
  const ends = atoms.map((a, i) => (a.label === '~' ? i : -1)).filter((i) => i >= 0);
  if (ends.length < 2) return;
  const e = structureExtent(atoms);
  const left = atomPos(p, atoms[ends[0]!]!).x + p.s * 0.45;
  const right = atomPos(p, atoms[ends[1]!]!).x - p.s * 0.45;
  const top = p.y + (e.minY - 0.55) * (p.sy ?? p.s);
  const bot = p.y + (e.maxY + 0.55) * (p.sy ?? p.s);
  const g = v.g;
  g.save();
  g.strokeStyle = v.th.text;
  g.lineWidth = 1.8;
  for (const [bx, d] of [[left, 1], [right, -1]] as const) {
    g.beginPath();
    g.moveTo(bx + d * 6, top);
    g.lineTo(bx, top);
    g.lineTo(bx, bot);
    g.lineTo(bx + d * 6, bot);
    g.stroke();
  }
  g.restore();
  // bei kurzen Bindungen liegt die Wellenlinie dicht an der Klammer: dann steht das n rechts von ihr
  const wave = atomPos(p, atoms[ends[1]!]!).x;
  label(v, 'n', wave - right < 14 ? wave + 5 : right + 5, bot + 2, { size: size + 1, weight: 700, color: v.th.series[0] });
}
