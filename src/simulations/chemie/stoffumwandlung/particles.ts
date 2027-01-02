/**
 * Einfaches Teilchenmodell für Klasse 5/6: Jeder Stoff hat seine eigene
 * Sorte Teilchen (eine Kugel, eigene Farbe), keine Formeln. Beim Schmelzen,
 * Lösen und Mischen bleiben die Teilchen dieselben und ordnen sich nur
 * anders an. Bei einer Reaktion verschwinden Teilchen der Ausgangsstoffe und
 * Teilchen neuer Stoffe entstehen; Gase steigen nach oben aus dem Kasten.
 *
 * Jedes Teilchen hat eine Sorte vorher und nachher (oder keine), einen
 * Start- und Zielort im Einheitsquadrat und eine Schwelle: Erreicht der
 * umgesetzte Anteil die Schwelle, wandelt es sich um.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { drawSphere, mixColor } from '../../../sim-core/chem';
import { label, legendItem, loc, type View } from './common';
import { rustColor, sandColor, saltColor, sugarColor, waxColor } from './devices';
import { hash, PROC, reactedAt, rng, type Localized, type ProcId } from './model';

export type Species = 'wachs' | 'sauerstoff' | 'co2' | 'wasser' | 'eisen' | 'rost' | 'natron' | 'saeure' | 'loesung' | 'zucker' | 'kohle' | 'salz' | 'sand';

const L = (de: string, en: string): Localized => ({ de, en });

export const SPECIES_NAME: Record<Species, Localized> = {
  wachs: L('Wachs', 'wax'),
  sauerstoff: L('Sauerstoff', 'oxygen'),
  co2: L('Kohlenstoffdioxid', 'carbon dioxide'),
  wasser: L('Wasser', 'water'),
  eisen: L('Eisen', 'iron'),
  rost: L('Rost', 'rust'),
  natron: L('Natron', 'baking soda'),
  saeure: L('Zitronensäure', 'citric acid'),
  loesung: L('gelöstes Salz', 'dissolved salt'),
  zucker: L('Zucker', 'sugar'),
  kohle: L('Kohle', 'charcoal'),
  salz: L('Kochsalz', 'table salt'),
  sand: L('Sand', 'sand'),
};

/** Farbe einer Teilchensorte (aus Thema und Atomfarben) */
export function speciesColor(v: View, s: Species): string {
  switch (s) {
    case 'wachs':
      return mixColor(waxColor(v), '#e9c46a', 0.35);
    case 'sauerstoff':
      return v.colors.o;
    case 'co2':
      return mixColor(v.colors.c, v.colors.o, 0.25);
    case 'wasser':
      return v.th.series[0]!;
    case 'eisen':
      return v.colors.metal;
    case 'rost':
      return rustColor(v);
    case 'natron':
      return saltColor(v);
    case 'saeure':
      return v.colors.s;
    case 'loesung':
      return v.colors.alkali;
    case 'zucker':
      return sugarColor(v, 0.2);
    case 'kohle':
      return mixColor(v.colors.c, '#000000', 0.4);
    case 'salz':
      return v.th.dark ? '#d9dde4' : '#eef1f5';
    default:
      return sandColor(v);
  }
}

/** Relative Größe der Teilchen (Kugelradius in Einheiten der Rasterzelle) */
const SIZE: Record<Species, number> = {
  wachs: 0.46,
  sauerstoff: 0.3,
  co2: 0.34,
  wasser: 0.3,
  eisen: 0.4,
  rost: 0.44,
  natron: 0.36,
  saeure: 0.36,
  loesung: 0.34,
  zucker: 0.46,
  kohle: 0.32,
  salz: 0.38,
  sand: 0.44,
};

export interface Particle {
  before: Species | null;
  after: Species | null;
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  /** umgesetzter Anteil, ab dem sich das Teilchen umwandelt (physikalisch: 0) */
  thr: number;
}

/** Gitterplatz in einem Block (Einheitskoordinaten) */
function lattice(i: number, cols: number, x0: number, y0: number, step: number): { x: number; y: number } {
  return { x: x0 + (i % cols) * step, y: y0 + Math.floor(i / cols) * step };
}

/** Zufälliger Platz in einem Bereich ohne Überlappung (grob) */
function spread(rand: () => number, n: number, x0: number, y0: number, w: number, h: number): { x: number; y: number }[] {
  const out: { x: number; y: number }[] = [];
  const minD = Math.min(w, h) / Math.sqrt(n) * 0.75;
  for (let i = 0; i < n; i++) {
    let best = { x: x0 + rand() * w, y: y0 + rand() * h };
    for (let k = 0; k < 20; k++) {
      const c = { x: x0 + rand() * w, y: y0 + rand() * h };
      if (out.every((q) => Math.hypot(q.x - c.x, q.y - c.y) >= minD)) {
        best = c;
        break;
      }
    }
    out.push(best);
  }
  return out;
}

const cache = new Map<ProcId, Particle[]>();

/** Teilchen eines Vorgangs (fest, reproduzierbar) */
export function particlesOf(id: ProcId): Particle[] {
  const hit = cache.get(id);
  if (hit) return hit;
  const rand = rng(17 + id.length * 31 + id.charCodeAt(0));
  const ps: Particle[] = [];
  const same = (s: Species, a: { x: number; y: number }, b: { x: number; y: number }) => ps.push({ before: s, after: s, x0: a.x, y0: a.y, x1: b.x, y1: b.y, thr: 0 });
  switch (id) {
    case 'eis':
    case 'wachs': {
      const s: Species = id === 'eis' ? 'wasser' : 'wachs';
      const n = 30;
      const liquid = spread(rand, n, 0.1, 0.5, 0.8, 0.42);
      for (let i = 0; i < n; i++) same(s, lattice(i, 6, 0.24, 0.42, 0.105), liquid[i]!);
      break;
    }
    case 'salz': {
      const water = spread(rand, 26, 0.08, 0.3, 0.84, 0.62);
      water.forEach((p) => same('wasser', p, { x: p.x + (rand() - 0.5) * 0.04, y: p.y + (rand() - 0.5) * 0.04 }));
      const dissolved = spread(rand, 12, 0.1, 0.32, 0.8, 0.58);
      for (let i = 0; i < 12; i++) same('salz', lattice(i, 4, 0.36, 0.72, 0.09), dissolved[i]!);
      break;
    }
    case 'mischen': {
      const mixed = spread(rand, 32, 0.08, 0.5, 0.84, 0.42);
      for (let i = 0; i < 16; i++) same('sand', lattice(i, 4, 0.1, 0.6, 0.09), mixed[2 * i]!);
      for (let i = 0; i < 16; i++) same('salz', lattice(i, 4, 0.6, 0.6, 0.09), mixed[2 * i + 1]!);
      break;
    }
    case 'kerze': {
      // Wachs unten als Block, Sauerstoff in der Luft darüber; je ein Wachs- und ein Sauerstoffteilchen
      // werden zu einem Kohlenstoffdioxid- und einem Wasserteilchen, die nach oben entweichen
      const n = 12;
      const air = spread(rand, n + 6, 0.08, 0.08, 0.84, 0.4);
      for (let i = 0; i < n; i++) {
        const w = lattice(i, 6, 0.22, 0.7, 0.11);
        const o = air[i]!;
        const thr = ((i + 0.5) / n) * 0.7;
        ps.push({ before: 'wachs', after: 'co2', x0: w.x, y0: w.y, x1: 0.2 + rand() * 0.6, y1: -0.15, thr });
        ps.push({ before: 'sauerstoff', after: 'wasser', x0: o.x, y0: o.y, x1: 0.2 + rand() * 0.6, y1: -0.2, thr });
      }
      // Sauerstoff, der übrig bleibt
      for (let i = n; i < n + 6; i++) same('sauerstoff', air[i]!, air[i]!);
      break;
    }
    case 'rosten': {
      const n = 18;
      const air = spread(rand, n, 0.08, 0.06, 0.84, 0.34);
      for (let i = 0; i < n; i++) {
        const f = lattice(i, 6, 0.2, 0.6, 0.12);
        const thr = hash(i * 3.7) * 0.95 + 0.02;
        ps.push({ before: 'eisen', after: 'rost', x0: f.x, y0: f.y, x1: f.x, y1: f.y, thr });
        // Sauerstoff wandert zum Eisen und wird eingebaut
        ps.push({ before: 'sauerstoff', after: null, x0: air[i]!.x, y0: air[i]!.y, x1: f.x, y1: f.y, thr });
      }
      break;
    }
    case 'brause': {
      const water = spread(rand, 18, 0.08, 0.3, 0.84, 0.62);
      water.forEach((p) => same('wasser', p, p));
      const n = 8;
      for (let i = 0; i < n; i++) {
        const a = lattice(i, 4, 0.3, 0.76, 0.1);
        const b = lattice(i, 4, 0.35, 0.86, 0.1);
        const thr = ((i + 0.5) / n) * 0.7;
        ps.push({ before: 'natron', after: 'co2', x0: a.x, y0: a.y, x1: 0.15 + rand() * 0.7, y1: -0.15, thr });
        ps.push({ before: 'saeure', after: 'loesung', x0: b.x, y0: b.y, x1: 0.12 + rand() * 0.76, y1: 0.35 + rand() * 0.55, thr });
      }
      break;
    }
    default: {
      // Zucker: erst schmelzen (Ordnung geht verloren), dann zerfallen in Kohle und Wasser (Dampf entweicht)
      const n = 18;
      const melt = spread(rand, n, 0.1, 0.55, 0.8, 0.38);
      for (let i = 0; i < n; i++) {
        const a = lattice(i, 6, 0.22, 0.56, 0.11);
        const thr = hash(i * 2.3) * 0.65 + 0.05;
        ps.push({ before: 'zucker', after: 'kohle', x0: a.x, y0: a.y, x1: melt[i]!.x, y1: melt[i]!.y, thr });
        ps.push({ before: null, after: 'wasser', x0: melt[i]!.x, y0: melt[i]!.y, x1: 0.15 + rand() * 0.7, y1: -0.2, thr });
      }
    }
  }
  cache.set(id, ps);
  return ps;
}

/** Sorten, die vorher bzw. nachher vorkommen (für Legende) */
export function speciesOf(id: ProcId, when: 'vorher' | 'nachher'): Species[] {
  const set = new Set<Species>();
  for (const p of particlesOf(id)) {
    const s = when === 'vorher' ? p.before : p.after;
    if (s) set.add(s);
  }
  if (id === 'kerze' && when === 'nachher') set.add('sauerstoff');
  return [...set];
}

/** Zählt die Teilchen je Sorte, die bei Fortschritt p im Kasten sichtbar sind */
export function countVisible(id: ProcId, p: number): Partial<Record<Species, number>> {
  const out: Partial<Record<Species, number>> = {};
  const r = reactedAt(id, p);
  for (const q of particlesOf(id)) {
    const st = stateOf(id, q, p, r);
    if (st.kind && st.y > -0.02) out[st.kind] = (out[st.kind] ?? 0) + 1;
  }
  return out;
}

interface PState {
  kind: Species | null;
  x: number;
  y: number;
  /** gerade umgewandelt (kleiner Ring) */
  flash: number;
  alpha: number;
}

function stateOf(id: ProcId, q: Particle, p: number, r: number): PState {
  if (q.before === q.after && q.thr === 0) {
    // gleicher Stoff: nur anders angeordnet
    const m = id === 'zucker' ? Math.min(1, p / 0.4) : p;
    return { kind: q.before, x: q.x0 + (q.x1 - q.x0) * m, y: q.y0 + (q.y1 - q.y0) * m, flash: 0, alpha: 1 };
  }
  if (id === 'zucker' && q.before === 'zucker') {
    // Zucker schmilzt zuerst (Platz wechselt), dann wird er zu Kohle
    const m = Math.min(1, p / 0.4);
    const x = q.x0 + (q.x1 - q.x0) * m;
    const y = q.y0 + (q.y1 - q.y0) * m;
    if (r < q.thr) return { kind: 'zucker', x, y, flash: 0, alpha: 1 };
    return { kind: 'kohle', x, y, flash: Math.max(0, 1 - (r - q.thr) / 0.12), alpha: 1 };
  }
  if (r < q.thr) {
    if (!q.before) return { kind: null, x: q.x0, y: q.y0, flash: 0, alpha: 0 };
    // vor der Umwandlung: Sauerstoff nähert sich schon etwas
    const near = q.after === null ? Math.max(0, 1 - (q.thr - r) / 0.2) * 0.85 : 0;
    return { kind: q.before, x: q.x0 + (q.x1 - q.x0) * near, y: q.y0 + (q.y1 - q.y0) * near, flash: 0, alpha: 1 };
  }
  const f = Math.min(1, (r - q.thr) / 0.3);
  if (!q.after) return { kind: null, x: q.x1, y: q.y1, flash: 0, alpha: 0 };
  // Rost bleibt am Platz, neue Gase steigen auf
  return { kind: q.after, x: q.x0 + (q.x1 - q.x0) * f, y: q.y0 + (q.y1 - q.y0) * f, flash: Math.max(0, 1 - (r - q.thr) / 0.12), alpha: 1 };
}

export interface ParticleBoxOptions {
  p: number;
  /** Zittern (Bewegung) */
  time: number;
  still: boolean;
  /** Rahmen und Hintergrund zeichnen */
  frame?: boolean;
}

/** Teilchenkasten eines Vorgangs bei Fortschritt p */
export function drawParticleBox(v: View, box: Rect, id: ProcId, o: ParticleBoxOptions): void {
  const g = v.g;
  if (o.frame !== false) {
    g.save();
    roundRect(g, box.x, box.y, box.w, box.h, 8);
    g.fillStyle = v.th.dark ? '#0d131c' : '#fbfcfe';
    g.fill();
    g.strokeStyle = withAlpha(v.th.text, 0.25);
    g.lineWidth = 1.2;
    g.stroke();
    g.restore();
  }
  const r = reactedAt(id, o.p);
  const s = Math.min(box.w, box.h);
  const cell = s / 9;
  // Flüssigkeit andeuten
  const liquid = id === 'salz' || id === 'brause';
  if (liquid) {
    g.save();
    roundRect(g, box.x + 2, box.y + box.h * 0.26, box.w - 4, box.h * 0.74 - 2, 6);
    g.fillStyle = withAlpha(v.th.series[0]!, v.th.dark ? 0.1 : 0.06);
    g.fill();
    g.restore();
  }
  g.save();
  roundRect(g, box.x, box.y, box.w, box.h, 8);
  g.clip();
  const t = o.still ? 0 : o.time;
  const ps = particlesOf(id);
  ps.forEach((q, i) => {
    const st = stateOf(id, q, o.p, r);
    if (!st.kind) return;
    // feste Stoffe zittern wenig, Flüssigkeiten und Gase mehr
    const solidNow = (st.kind === q.before && st.y === q.y0 && st.x === q.x0) || st.kind === 'rost' || st.kind === 'kohle';
    const amp = (solidNow ? 0.006 : 0.018) * (o.still ? 0 : 1);
    const jx = Math.sin(t * 5 + i * 1.7) * amp;
    const jy = Math.cos(t * 4.3 + i * 2.1) * amp;
    const x = box.x + (st.x + jx) * box.w;
    const y = box.y + (st.y + jy) * box.h;
    const rad = cell * SIZE[st.kind];
    drawSphere(g, x, y, rad, speciesColor(v, st.kind), { dark: v.th.dark, alpha: st.alpha });
    if (st.kind === 'rost') drawSphere(g, x + rad * 0.55, y - rad * 0.5, rad * 0.5, v.colors.o, { dark: v.th.dark });
    if (st.flash > 0) {
      g.save();
      g.strokeStyle = withAlpha(v.th.series[4]!, st.flash);
      g.lineWidth = 2;
      g.beginPath();
      g.arc(x, y, rad * (1.6 + (1 - st.flash)), 0, Math.PI * 2);
      g.stroke();
      g.restore();
    }
  });
  g.restore();
}

/** Legende der Teilchensorten; gibt die Höhe zurück */
export function speciesLegend(v: View, x: number, y: number, w: number, kinds: readonly Species[]): number {
  let cx = x;
  let cy = y;
  for (const k of kinds) {
    const text = loc(v, SPECIES_NAME[k]);
    const wid = 18 + text.length * 6.6;
    if (cx + wid > x + w && cx > x) {
      cx = x;
      cy += 18;
    }
    cx += legendItem(v, cx, cy, speciesColor(v, k), text) + 12;
  }
  return cy - y + 18;
}

/** Kurzer Satz: Was passiert mit den Teilchen? */
export function particleSentence(v: View, id: ProcId): string {
  const kind = PROC[id].kind;
  const de =
    kind === 'neu'
      ? 'Die Teilchen der Ausgangsstoffe werden umgebaut, Teilchen neuer Stoffe entstehen.'
      : id === 'salz'
        ? 'Dieselben Salzteilchen verteilen sich zwischen den Wasserteilchen.'
        : id === 'mischen'
          ? 'Sand- und Salzteilchen liegen nur durcheinander.'
          : 'Dieselben Teilchen, nur anders angeordnet.';
  const en =
    kind === 'neu'
      ? 'The particles of the starting substances are rebuilt; particles of new substances form.'
      : id === 'salz'
        ? 'The same salt particles spread out between the water particles.'
        : id === 'mischen'
          ? 'Sand and salt particles are just mixed up.'
          : 'The same particles, only arranged differently.';
  return v.lang === 'de' ? de : en;
}

/** kleine Zahlleiste „vorher n · nachher m“ für die Karte */
export function speciesCountLine(v: View, x: number, y: number, counts: Partial<Record<Species, number>>): void {
  let cx = x;
  for (const [k, n] of Object.entries(counts) as [Species, number][]) {
    cx += legendItem(v, cx, y, speciesColor(v, k), `${n}`) + 10;
  }
  if (cx === x) label(v, '–', x, y, { size: 12, color: v.th.muted });
}
