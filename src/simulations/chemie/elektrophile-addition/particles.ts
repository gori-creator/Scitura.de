/**
 * Teilchenmodell des Konkurrenzversuchs: Ethen und Brom in Wasser mit
 * Natriumchlorid. Teilchen bewegen sich frei im Kasten (zweidimensional,
 * stark verlangsamt). Reaktionen nur in den Kombinationen, die der
 * Mechanismus erlaubt:
 *
 * - Ethen + Br₂ → Bromonium-Ion + Br⁻ (Stoß)
 * - Bromonium-Ion + Br⁻ → 1,2-Dibromethan (Stoß)
 * - Bromonium-Ion + Cl⁻ → 1-Brom-2-chlorethan (Stoß, halbe Wahrscheinlichkeit)
 * - Bromonium-Ion + H₂O → 2-Bromethanol + H⁺ (Wasser ist überall: feste Rate)
 *
 * Ethen reagiert nie mit Cl⁻ oder Br⁻, und es gibt kein Cl₂: 1,2-Dichlorethan
 * kann nicht entstehen. Wahrscheinlichkeiten sind Modellwerte.
 */

export type PKind = 'E' | 'B' | 'I' | 'Br' | 'Cl' | 'Na' | 'PBr' | 'PCl' | 'POH' | 'H';
export const P_KINDS: readonly PKind[] = ['E', 'B', 'I', 'Br', 'Cl', 'Na', 'PBr', 'PCl', 'POH', 'H'];

/** Radius in Kastenbreiten. */
export const P_RADIUS: Record<PKind, number> = { E: 0.028, B: 0.026, I: 0.032, Br: 0.017, Cl: 0.015, Na: 0.012, PBr: 0.034, PCl: 0.032, POH: 0.032, H: 0.014 };

/** Trefferwahrscheinlichkeiten je Stoß (Modellwerte). */
export const HIT_ADD = 0.7;
export const HIT_BR = 1;
export const HIT_CL = 0.5;
/** Rate, mit der Wasser ein Bromonium-Ion öffnet (je s, Modellwert). */
export const WATER_RATE = 0.08;

export interface Particle {
  kind: PKind;
  x: number;
  y: number;
  vx: number;
  vy: number;
  /** Alter seit der letzten Umwandlung (für Aufblitzen) in s */
  age: number;
}

export interface ReactorOptions {
  ethene?: number;
  bromine?: number;
  /** c(NaCl) in mol/L; je 0,1 mol/L ein Ionenpaar */
  nacl: number;
  /** ohne Wasser (Brom in Dichlormethan) */
  water?: boolean;
  aspect?: number;
  seed?: number;
}

export class CompetitionReactor {
  readonly aspect: number;
  readonly particles: Particle[] = [];
  readonly water: boolean;
  t = 0;
  counts: Record<'add' | 'PBr' | 'PCl' | 'POH', number> = { add: 0, PBr: 0, PCl: 0, POH: 0 };
  private s: number;

  constructor(o: ReactorOptions) {
    this.aspect = o.aspect ?? 0.66;
    this.water = o.water ?? true;
    this.s = ((o.seed ?? 7) * 2654435761) >>> 0 || 1;
    const nE = o.ethene ?? 14;
    const nB = o.bromine ?? 14;
    const nCl = Math.round(Math.max(0, Math.min(3, o.nacl)) * 10);
    for (let i = 0; i < nE; i++) this.spawn('E');
    for (let i = 0; i < nB; i++) this.spawn('B');
    for (let i = 0; i < nCl; i++) {
      this.spawn('Cl');
      this.spawn('Na');
    }
  }

  private rand(): number {
    let s = this.s;
    s ^= s << 13;
    s >>>= 0;
    s ^= s >>> 17;
    s ^= s << 5;
    s >>>= 0;
    this.s = s;
    return s / 4294967296;
  }

  spawn(kind: PKind, x?: number, y?: number): Particle {
    const sp = 0.16 + this.rand() * 0.12;
    const a = this.rand() * Math.PI * 2;
    const r = P_RADIUS[kind];
    const p: Particle = {
      kind,
      x: x ?? r + this.rand() * (1 - 2 * r),
      y: y ?? r + this.rand() * (this.aspect - 2 * r),
      vx: Math.cos(a) * sp * (kind === 'Na' || kind === 'Cl' || kind === 'Br' || kind === 'H' ? 1.3 : 1),
      vy: Math.sin(a) * sp * (kind === 'Na' || kind === 'Cl' || kind === 'Br' || kind === 'H' ? 1.3 : 1),
      age: 99,
    };
    this.particles.push(p);
    return p;
  }

  count(kind: PKind): number {
    return this.particles.reduce((n, p) => n + (p.kind === kind ? 1 : 0), 0);
  }

  /** Summe der Produktmoleküle. */
  products(): number {
    return this.counts.PBr + this.counts.PCl + this.counts.POH;
  }

  /** Anteile der Produkte (0…1), leer → alle 0. */
  shares(): { PBr: number; PCl: number; POH: number } {
    const n = this.products();
    if (n === 0) return { PBr: 0, PCl: 0, POH: 0 };
    return { PBr: this.counts.PBr / n, PCl: this.counts.PCl / n, POH: this.counts.POH / n };
  }

  /** Erhaltung: Jedes C₂-Gerüst ist Ethen, Bromonium-Ion oder ein Produkt. */
  carbonSkeletons(): number {
    return this.particles.reduce((n, p) => n + (p.kind === 'E' || p.kind === 'I' || p.kind === 'PBr' || p.kind === 'PCl' || p.kind === 'POH' ? 1 : 0), 0);
  }

  /** Erhaltung: Bromatome (Br₂ zählt doppelt). */
  bromineAtoms(): number {
    const per: Partial<Record<PKind, number>> = { B: 2, I: 1, Br: 1, PBr: 2, PCl: 1, POH: 1 };
    return this.particles.reduce((n, p) => n + (per[p.kind] ?? 0), 0);
  }

  /** Erhaltung: Chloratome. */
  chlorineAtoms(): number {
    return this.particles.reduce((n, p) => n + (p.kind === 'Cl' || p.kind === 'PCl' ? 1 : 0), 0);
  }

  /** Ladungssumme (Ionen). */
  charge(): number {
    const q: Partial<Record<PKind, number>> = { I: 1, Br: -1, Cl: -1, Na: 1, H: 1 };
    return this.particles.reduce((n, p) => n + (q[p.kind] ?? 0), 0);
  }

  step(dt: number): void {
    const sub = 1 / 120;
    let left = Math.max(0, dt);
    while (left > 1e-9) {
      const h = Math.min(sub, left);
      left -= h;
      this.t += h;
      this.move(h);
      this.react(h);
    }
  }

  private move(h: number): void {
    for (const p of this.particles) {
      p.age += h;
      p.x += p.vx * h;
      p.y += p.vy * h;
      const r = P_RADIUS[p.kind];
      if (p.x < r) {
        p.x = r;
        p.vx = Math.abs(p.vx);
      } else if (p.x > 1 - r) {
        p.x = 1 - r;
        p.vx = -Math.abs(p.vx);
      }
      if (p.y < r) {
        p.y = r;
        p.vy = Math.abs(p.vy);
      } else if (p.y > this.aspect - r) {
        p.y = this.aspect - r;
        p.vy = -Math.abs(p.vy);
      }
    }
  }

  private transform(p: Particle, kind: PKind): void {
    p.kind = kind;
    p.age = 0;
  }

  private remove(p: Particle): void {
    const i = this.particles.indexOf(p);
    if (i >= 0) this.particles.splice(i, 1);
  }

  private react(h: number): void {
    // Wasser öffnet Bromonium-Ionen mit fester Rate
    if (this.water) {
      for (const p of [...this.particles]) {
        if (p.kind === 'I' && p.age > 0.3 && this.rand() < WATER_RATE * h) {
          this.transform(p, 'POH');
          this.counts.POH++;
          this.spawn('H', p.x, p.y);
        }
      }
    }
    const ps = this.particles;
    for (let i = 0; i < ps.length; i++) {
      const a = ps[i]!;
      for (let j = i + 1; j < ps.length; j++) {
        const b = ps[j]!;
        const dx = a.x - b.x;
        const dy = a.y - b.y;
        const rr = P_RADIUS[a.kind] + P_RADIUS[b.kind];
        if (dx * dx + dy * dy > rr * rr) continue;
        // Stoßpartner sortieren
        const pair = (k1: PKind, k2: PKind): [Particle, Particle] | null => (a.kind === k1 && b.kind === k2 ? [a, b] : a.kind === k2 && b.kind === k1 ? [b, a] : null);
        const add = pair('E', 'B');
        if (add && this.rand() < HIT_ADD) {
          const [e, br2] = add;
          this.transform(e, 'I');
          this.transform(br2, 'Br');
          // Bromid fliegt weg
          br2.vx = -e.vx * 1.4;
          br2.vy = -e.vy * 1.4;
          this.counts.add++;
          continue;
        }
        const ib = pair('I', 'Br');
        if (ib && ib[0].age > 0.3 && this.rand() < HIT_BR) {
          this.transform(ib[0], 'PBr');
          this.remove(ib[1]);
          this.counts.PBr++;
          return;
        }
        const ic = pair('I', 'Cl');
        if (ic && ic[0].age > 0.3 && this.rand() < HIT_CL) {
          this.transform(ic[0], 'PCl');
          this.remove(ic[1]);
          this.counts.PCl++;
          return;
        }
      }
    }
  }
}
