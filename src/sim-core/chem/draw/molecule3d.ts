/**
 * Räumliche Moleküle: baut aus einem `Molecule` (2D-Beschreibung mit H-Atomen) ein Modell mit
 * den üblichen Winkeln (Tetraeder 109,5°, Dreieck 120°, linear 180°) und zeichnet es als
 * drehbares Kugel-Stab- oder Kalottenmodell mit Tiefe.
 *
 * Aufbau: Die längste Kette liegt gestreckt (Zickzack), Zweige stehen auf Lücke. An einer
 * Doppelbindung entscheidet die 2D-Lage über cis und trans. Moleküle mit Ringen behalten ihre
 * 2D-Lage samt `z` (hier gibt es keine einfache Regel).
 *
 * Koordinaten in Längen einer C–C-Bindung, y nach oben, z zum Betrachter.
 */
import { drawCard, roundRect, withAlpha } from '../../draw';
import type { PointerTarget, Surface, SurfacePointer } from '../../surface';
import { drawSphere, drawSphereLabel, type ChemTheme } from './atoms';
import { atomColor, mixColor, type AtomColors } from './colors';
import type { BondOrder, Molecule } from './molecule';
import { ballRadius, spaceFillRadius } from './molecule-draw';

export type Vec3D = readonly [number, number, number];

export interface Molecule3D {
  /** Gleiche Reihenfolge wie `Molecule.atoms` */
  atoms: { el: string; pos: Vec3D; charge: number }[];
  bonds: { a: number; b: number; order: BondOrder }[];
}

export type Model3DStyle = 'ballstick' | 'spacefill';

const add = (a: Vec3D, b: Vec3D, k = 1): Vec3D => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const dot = (a: Vec3D, b: Vec3D): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: Vec3D, b: Vec3D): Vec3D => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const norm = (a: Vec3D): Vec3D => {
  const l = Math.hypot(...a) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};
/** Anteil von `v` senkrecht zu `axis` mit Länge 1; `null`, wenn beide parallel sind */
const perp = (v: Vec3D, axis: Vec3D): Vec3D | null => {
  const p = add(v, axis, -dot(v, axis));
  return Math.hypot(...p) < 1e-6 ? null : norm(p);
};
const turn = (v: Vec3D, axis: Vec3D, angle: number): Vec3D => {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  const w = cross(axis, v);
  const k = dot(axis, v) * (1 - c);
  return [v[0] * c + w[0] * s + axis[0] * k, v[1] * c + w[1] * s + axis[1] * k, v[2] * c + w[2] * s + axis[2] * k];
};

/** Bindungslänge im Vergleich zu C–C (gerundete Tabellenwerte: C–C 154 pm = 1) */
export function relativeBondLength(a: string, b: string, order: BondOrder): number {
  const key = [a, b].sort().join('');
  const single: Record<string, number> = { CC: 1, CH: 0.71, HO: 0.62, HN: 0.66, CO: 0.93, CN: 0.95, CCl: 1.15, BrC: 1.26, CF: 0.88, CS: 1.18, CI: 1.39, HS: 0.87 };
  if (order === 1) return single[key] ?? 1;
  if (order === 2) return key === 'CO' ? 0.79 : 0.87;
  return 0.78;
}

const TETRA = Math.acos(-1 / 3);

/** Räumliches Modell aus der 2D-Beschreibung */
export function moleculeTo3D(mol: Molecule): Molecule3D {
  const { atoms, bonds } = mol;
  const next: { to: number; order: BondOrder }[][] = atoms.map(() => []);
  for (const b of bonds) {
    next[b.a]!.push({ to: b.b, order: b.order });
    next[b.b]!.push({ to: b.a, order: b.order });
  }
  const flat = (): Molecule3D => ({ atoms: atoms.map((a) => ({ el: a.el, pos: [a.x, -a.y, a.z ?? 0], charge: a.charge ?? 0 })), bonds: bonds.map(({ a, b, order }) => ({ a, b, order })) });
  // Erreichbar ohne Ring? Sonst 2D-Lage behalten
  const seen = new Set([0]);
  const queue = [0];
  for (let i = queue.pop(); i !== undefined; i = queue.pop()) for (const n of next[i]!) if (!seen.has(n.to)) queue.push((seen.add(n.to), n.to));
  if (!atoms.length || seen.size !== atoms.length || bonds.length !== atoms.length - 1) return flat();

  // Länge der längsten Kette schwerer Atome hinter `i` (von `from` aus gesehen)
  const depth = (i: number, from: number): number => (atoms[i]!.el === 'H' ? 0 : 1 + Math.max(0, ...next[i]!.filter((n) => n.to !== from).map((n) => depth(n.to, i))));
  // Kohlenstoff führt die Hauptkette, damit z. B. =O und –OH zu Seitengruppen werden
  const rank = (i: number, from: number): number => depth(i, from) * 10 + (atoms[i]!.el === 'C' ? 5 : 0) + next[i]!.length * 0.1;
  const angleAt = (i: number): number => {
    const doubles = next[i]!.filter((n) => n.order === 2).length;
    if (next[i]!.some((n) => n.order === 3) || doubles >= 2) return Math.PI;
    return doubles === 1 ? (2 * Math.PI) / 3 : TETRA;
  };

  const pos: Vec3D[] = atoms.map(() => [0, 0, 0]);
  /** Setzt alle Nachbarn von `i` außer `from`; `d`: Richtung von `from` nach `i`, `r`: dorthin zeigt der wichtigste Nachbar */
  const place = (i: number, from: number, d: Vec3D, r: Vec3D): void => {
    const kids = next[i]!.filter((n) => n.to !== from).sort((a, b) => rank(b.to, i) - rank(a.to, i));
    const bend = Math.PI - angleAt(i);
    const step = angleAt(i) === TETRA ? (2 * Math.PI) / 3 : Math.PI;
    kids.forEach((kid, k) => {
      const side = turn(r, d, k * step);
      const dir = norm(add([d[0] * Math.cos(bend), d[1] * Math.cos(bend), d[2] * Math.cos(bend)], side, Math.sin(bend)));
      pos[kid.to] = add(pos[i]!, dir, relativeBondLength(atoms[i]!.el, atoms[kid.to]!.el, kid.order));
      let ref = perp(d, dir) ?? r;
      if (kid.order === 2 && isCis(from, i, kid.to)) ref = [-ref[0], -ref[1], -ref[2]];
      place(kid.to, i, dir, ref);
    });
  };
  /** Liegen `from` und der wichtigste Nachbar von `j` in der 2D-Zeichnung auf derselben Seite der Bindung i=j? */
  const isCis = (from: number, i: number, j: number): boolean => {
    const main = next[j]!.filter((n) => n.to !== i).sort((a, b) => rank(b.to, j) - rank(a.to, j))[0]?.to;
    if (main === undefined) return false;
    const A = atoms[i]!;
    const B = atoms[j]!;
    const side = (k: number): number => (B.x - A.x) * (atoms[k]!.y - A.y) - (B.y - A.y) * (atoms[k]!.x - A.x);
    return side(from) * side(main) > 1e-6;
  };

  // Beginn am Ende der längsten Kette
  let root = 0;
  atoms.forEach((_, i) => {
    if (next[i]!.length && rank(i, -1) > rank(root, -1)) root = i;
  });
  const first = next[root]!.slice().sort((a, b) => rank(b.to, root) - rank(a.to, root))[0];
  if (first) {
    // Das erste Atom hat keinen Vorgänger: Der wichtigste Nachbar gibt die Achse vor
    const d: Vec3D = [-1, 0, 0];
    const r: Vec3D = [0, 1, 0];
    pos[first.to] = [relativeBondLength(atoms[root]!.el, atoms[first.to]!.el, first.order), 0, 0];
    place(root, first.to, d, r);
    const other = next[root]!.filter((n) => n.to !== first.to).sort((a, b) => rank(b.to, root) - rank(a.to, root))[0];
    const v: Vec3D = other ? norm(add(pos[other.to]!, pos[root]!, -1)) : r;
    let ref = perp([-v[0], -v[1], -v[2]], [1, 0, 0]) ?? r;
    if (other && first.order === 2 && isCis(other.to, root, first.to)) ref = [-ref[0], -ref[1], -ref[2]];
    place(first.to, root, [1, 0, 0], ref);
  }
  return orient({ atoms: atoms.map((a, i) => ({ el: a.el, pos: pos[i]!, charge: a.charge ?? 0 })), bonds: bonds.map(({ a, b, order }) => ({ a, b, order })) }, atoms.map((a) => a.x));
}

/** Dreht das Modell so, dass die Kette waagerecht und die Zickzack-Ebene zum Betrachter liegt; links bleibt links. */
function orient(m: Molecule3D, x2d: number[]): Molecule3D {
  const w = m.atoms.map((a) => (a.el === 'H' ? 0.15 : 1));
  const sum = w.reduce((a, b) => a + b, 0);
  const mid = m.atoms.reduce<Vec3D>((c, a, i) => add(c, a.pos, w[i]! / sum), [0, 0, 0]);
  const P = m.atoms.map((a) => add(a.pos, mid, -1));
  // Hauptachsen durch wiederholtes Anwenden der Streuungsmatrix
  const axis = (start: Vec3D, not: Vec3D | null): Vec3D => {
    let v = start;
    for (let k = 0; k < 60; k++) {
      let s: Vec3D = [0, 0, 0];
      P.forEach((q, i) => (s = add(s, q, w[i]! * dot(q, v))));
      if (not) s = add(s, not, -dot(s, not));
      if (Math.hypot(...s) < 1e-6) return v;
      v = norm(s);
    }
    return v;
  };
  let ex = axis([1, 0.02, 0.01], null);
  if (P.reduce((s, q, i) => s + dot(q, ex) * (x2d[i]! - x2d[0]!), 0) < 0) ex = [-ex[0], -ex[1], -ex[2]];
  const ey = axis(perp([0.03, 1, 0.02], ex) ?? [0, 1, 0], ex);
  const ez = cross(ex, ey);
  const Q = P.map((q): Vec3D => [dot(q, ex), dot(q, ey), dot(q, ez)]);
  const c = [0, 1, 2].map((k) => (Math.min(...Q.map((q) => q[k]!)) + Math.max(...Q.map((q) => q[k]!))) / 2);
  return { ...m, atoms: m.atoms.map((a, i) => ({ ...a, pos: [Q[i]![0] - c[0]!, Q[i]![1] - c[1]!, Q[i]![2] - c[2]!] })) };
}

/* ------------------------------------------------------------------ */
/* Zeichnen                                                            */
/* ------------------------------------------------------------------ */

const radiusOf = (el: string, style: Model3DStyle): number => (style === 'spacefill' ? spaceFillRadius(el) * 0.92 : ballRadius(el) * 1.12);

/** Dreht um die senkrechte Achse (`yaw`), dann um die waagerechte (`pitch`); Bogenmaß */
export function rotateView(p: Vec3D, yaw: number, pitch: number): Vec3D {
  const x = p[0] * Math.cos(yaw) + p[2] * Math.sin(yaw);
  const z = -p[0] * Math.sin(yaw) + p[2] * Math.cos(yaw);
  return [x, p[1] * Math.cos(pitch) - z * Math.sin(pitch), p[1] * Math.sin(pitch) + z * Math.cos(pitch)];
}

/** Größte Bindungslänge (px), mit der das Modell in dieser Drehung in w × h passt (die Breite reicht für jede Drehung) */
export function fitMolecule3D(m: Molecule3D, style: Model3DStyle, w: number, h: number, yaw = 0, pitch = 0, max = 90): number {
  let rx = 0.3;
  let ry = 0.3;
  for (const a of m.atoms) {
    const r = radiusOf(a.el, style);
    rx = Math.max(rx, Math.hypot(a.pos[0], a.pos[2]) + r);
    ry = Math.max(ry, Math.abs(rotateView(a.pos, yaw, pitch)[1]) + r);
  }
  return Math.min(max, w / (2 * rx * 1.06), h / (2 * ry * 1.06));
}

export interface Molecule3DOptions {
  cx: number;
  cy: number;
  /** Länge einer C–C-Bindung in px */
  bond: number;
  yaw: number;
  pitch: number;
  style: Model3DStyle;
  colors: AtomColors;
  theme: ChemTheme;
  /** Elementsymbole auf den Kugeln (nur wo sie lesbar groß sind) */
  labels?: boolean;
  /** Gruppen mit leuchtendem Hof, z. B. die OH-Gruppe */
  /** Weicher Hof hinter Atomen; strength 0–1 (Standard 1) */
  glow?: { atoms: readonly number[]; color: string; strength?: number }[];
  /** Weicher Schatten auf dem Boden */
  floor?: boolean;
}

export interface ScreenAtom {
  x: number;
  y: number;
  /** Tiefe, positiv = nach vorn */
  z: number;
  r: number;
}

/** Zeichnet das Modell; gibt Lage und Radius jedes Atoms auf dem Bildschirm zurück (Reihenfolge wie `atoms`). */
export function drawMolecule3D(g: CanvasRenderingContext2D, m: Molecule3D, o: Molecule3DOptions): ScreenAtom[] {
  const S = m.atoms.map((a): ScreenAtom => {
    const v = rotateView(a.pos, o.yaw, o.pitch);
    const f = 1 / (1 - v[2] * 0.035);
    return { x: o.cx + v[0] * o.bond * f, y: o.cy - v[1] * o.bond * f, z: v[2], r: radiusOf(a.el, o.style) * o.bond * f };
  });
  if (!S.length) return S;
  g.save();
  if (o.floor) {
    const x0 = Math.min(...S.map((s) => s.x - s.r));
    const x1 = Math.max(...S.map((s) => s.x + s.r));
    const y1 = Math.max(...S.map((s) => s.y + s.r));
    const rx = (x1 - x0) * 0.5;
    const ry = Math.min(16, o.bond * 0.2);
    g.save();
    g.translate((x0 + x1) / 2, y1 + ry * 1.1);
    g.scale(1, ry / rx);
    const shade = g.createRadialGradient(0, 0, 0, 0, 0, rx);
    shade.addColorStop(0, `rgba(10,20,45,${o.theme.dark ? 0.55 : 0.2})`);
    shade.addColorStop(1, 'rgba(10,20,45,0)');
    g.fillStyle = shade;
    g.beginPath();
    g.arc(0, 0, rx, 0, Math.PI * 2);
    g.fill();
    g.restore();
  }
  for (const group of o.glow ?? [])
    for (const i of group.atoms) {
      const s = S[i];
      if (!s) continue;
      const R = s.r + o.bond * 0.34;
      const halo = g.createRadialGradient(s.x, s.y, s.r * 0.6, s.x, s.y, R);
      halo.addColorStop(0, withAlpha(group.color, (o.theme.dark ? 0.6 : 0.45) * (group.strength ?? 1)));
      halo.addColorStop(1, withAlpha(group.color, 0));
      g.fillStyle = halo;
      g.beginPath();
      g.arc(s.x, s.y, R, 0, Math.PI * 2);
      g.fill();
    }
  const items: { z: number; paint: () => void }[] = S.map((s, i) => ({ z: s.z, paint: () => ball(i) }));
  const ball = (i: number): void => {
    const a = m.atoms[i]!;
    const s = S[i]!;
    const color = atomColor(o.colors, a.el);
    drawSphere(g, s.x, s.y, s.r, color, { dark: o.theme.dark });
    if (o.labels && s.r >= 11) drawSphereLabel(g, a.el, s.x, s.y, s.r, color, o.theme);
  };
  if (o.style === 'ballstick')
    for (const b of m.bonds) {
      const A = S[b.a]!;
      const B = S[b.b]!;
      items.push({ z: (A.z + B.z) / 2 - 0.02, paint: () => stick(g, A, B, b.order, o) });
    }
  items.sort((a, b) => a.z - b.z);
  for (const it of items) it.paint();
  g.restore();
  return S;
}

/** Bindung als runder Stab; Mehrfachbindungen als zwei oder drei Stäbe nebeneinander */
function stick(g: CanvasRenderingContext2D, A: ScreenAtom, B: ScreenAtom, order: BondOrder, o: Molecule3DOptions): void {
  const len = Math.hypot(B.x - A.x, B.y - A.y);
  if (len < 1) return;
  const nx = -(B.y - A.y) / len;
  const ny = (B.x - A.x) / len;
  const width = o.bond * (order === 1 ? 0.19 : 0.13);
  const gap = o.bond * 0.2;
  const base = o.theme.dark ? '#8d97a8' : '#a3abb8';
  g.lineCap = 'butt';
  for (let k = 0; k < order; k++) {
    const off = (k - (order - 1) / 2) * gap;
    const x = A.x + nx * off;
    const y = A.y + ny * off;
    const grad = g.createLinearGradient(x - (nx * width) / 2, y - (ny * width) / 2, x + (nx * width) / 2, y + (ny * width) / 2);
    // Licht von oben links
    const lit = nx * -0.6 + ny * -0.8 > 0 ? [1, 0.65, 0] : [0, 0.35, 1];
    grad.addColorStop(lit[0]!, mixColor(base, '#000000', 0.42));
    grad.addColorStop(lit[1]!, mixColor(base, '#ffffff', 0.55));
    grad.addColorStop(lit[2]!, mixColor(base, '#000000', 0.12));
    g.strokeStyle = grad;
    g.lineWidth = width;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(B.x + nx * off, B.y + ny * off);
    g.stroke();
  }
}

/** Bühne für ein großes Modell: Karte mit weichem Licht in der Mitte und angedeutetem Boden */
export function drawModelStage(g: CanvasRenderingContext2D, r: { x: number; y: number; w: number; h: number }, t: ChemTheme, accent: string): void {
  drawCard(g, r, t, accent);
  g.save();
  roundRect(g, r.x + 1, r.y + 1, r.w - 2, r.h - 2, 12);
  g.clip();
  const sky = g.createLinearGradient(0, r.y, 0, r.y + r.h);
  sky.addColorStop(0, withAlpha(accent, t.dark ? 0.1 : 0.05));
  sky.addColorStop(0.72, withAlpha(accent, t.dark ? 0.2 : 0.13));
  sky.addColorStop(1, withAlpha(accent, t.dark ? 0.08 : 0.04));
  g.fillStyle = sky;
  g.fillRect(r.x, r.y, r.w, r.h);
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h * 0.42;
  const R = Math.max(r.w * 0.5, r.h * 0.7);
  g.translate(cx, cy);
  g.scale(1, Math.min(1, (r.h * 0.75) / R));
  const light = g.createRadialGradient(0, 0, 0, 0, 0, R);
  light.addColorStop(0, t.dark ? 'rgba(130,160,220,0.2)' : 'rgba(255,255,255,0.95)');
  light.addColorStop(1, t.dark ? 'rgba(130,160,220,0)' : 'rgba(255,255,255,0)');
  g.fillStyle = light;
  g.fillRect(-r.w, -r.h * 3, r.w * 2, r.h * 6);
  g.restore();
}

/* ------------------------------------------------------------------ */
/* Drehen mit dem Finger oder der Maus                                 */
/* ------------------------------------------------------------------ */

/** Bereich, in dem Ziehen das Modell dreht. `area` je Bild setzen; `null` schaltet ihn ab. */
export class TurnArea implements PointerTarget {
  yaw: number;
  pitch: number;
  area: { x: number; y: number; w: number; h: number } | null = null;
  /** Hat schon jemand gedreht? Dann kann der Hinweis „Ziehen zum Drehen“ entfallen. */
  used = false;
  private last: { x: number; y: number } | null = null;

  constructor(
    private readonly surface: Surface,
    private readonly start: { yaw: number; pitch: number } = { yaw: -0.35, pitch: 0.22 },
  ) {
    this.yaw = start.yaw;
    this.pitch = start.pitch;
    surface.addTarget(this);
  }

  reset(): void {
    this.yaw = this.start.yaw;
    this.pitch = this.start.pitch;
  }

  contains(px: number, py: number): boolean {
    const a = this.area;
    return a !== null && px >= a.x && px <= a.x + a.w && py >= a.y && py <= a.y + a.h;
  }

  pointerDown(p: SurfacePointer): boolean {
    this.last = { x: p.px, y: p.py };
    return true;
  }

  pointerMove(p: SurfacePointer): void {
    if (!this.last) return;
    this.yaw += (p.px - this.last.x) * 0.011;
    this.pitch = Math.max(-1.2, Math.min(1.2, this.pitch + (p.py - this.last.y) * 0.011));
    this.last = { x: p.px, y: p.py };
    this.used = true;
    this.surface.host.requestRender();
  }

  pointerUp(): void {
    this.last = null;
  }

  hover(p: SurfacePointer | null): void {
    this.surface.setCursor(p ? 'grab' : '');
  }

  wheel(): boolean {
    return false;
  }
}

export interface ModelViewOptions {
  /** Schlüssel des Moleküls: Das Modell wird nur gebaut, wenn er neu ist */
  key: string;
  build: () => Molecule;
  style: Model3DStyle;
  box: { x: number; y: number; w: number; h: number };
  colors: AtomColors;
  theme: ChemTheme;
  /** Größte Bindungslänge in px (Standard 84) */
  max?: number;
  /** Atome mit leuchtendem Hof, aus dem Modell bestimmt */
  glow?: (m: Molecule3D) => { atoms: readonly number[]; color: string; strength?: number }[];
  labels?: boolean;
}

/** Drehbares Modell als Blickfang: merkt sich gebaute Modelle und die Drehung. */
export class ModelView extends TurnArea {
  private readonly models = new Map<string, Molecule3D>();

  model(key: string, build: () => Molecule): Molecule3D {
    let m = this.models.get(key);
    if (!m) this.models.set(key, (m = moleculeTo3D(build())));
    return m;
  }

  /** Größte passende Bindungslänge, z. B. für einen gemeinsamen Maßstab mehrerer Modelle */
  fit(o: Pick<ModelViewOptions, 'key' | 'build' | 'style' | 'box' | 'max'>): number {
    return fitMolecule3D(this.model(o.key, o.build), o.style, o.box.w, o.box.h - 14, this.yaw, this.pitch, o.max ?? 84);
  }

  /** Zeichnet das Modell mittig in den Bereich; der Bereich reagiert auf Ziehen, wenn `area` noch leer ist. */
  draw(g: CanvasRenderingContext2D, o: ModelViewOptions): { atoms: ScreenAtom[]; model: Molecule3D; bond: number } {
    const model = this.model(o.key, o.build);
    const bond = this.fit(o);
    this.area ??= o.box;
    const atoms = drawMolecule3D(g, model, {
      cx: o.box.x + o.box.w / 2,
      cy: o.box.y + o.box.h / 2 - 5,
      bond,
      yaw: this.yaw,
      pitch: this.pitch,
      style: o.style,
      colors: o.colors,
      theme: o.theme,
      floor: true,
      labels: o.labels,
      glow: o.glow?.(model),
    });
    return { atoms, model, bond };
  }

  /** Kleiner Hinweis „Ziehen zum Drehen“, bis jemand gedreht hat */
  hint(g: CanvasRenderingContext2D, lang: string, x: number, y: number, align: CanvasTextAlign, t: ChemTheme): void {
    if (this.used) return;
    g.save();
    g.font = `550 12px ${t.font}`;
    g.fillStyle = t.muted;
    g.textAlign = align;
    g.textBaseline = 'alphabetic';
    g.fillText(lang === 'en' ? 'Drag to rotate' : 'Ziehen zum Drehen', x, y);
    g.restore();
  }
}
