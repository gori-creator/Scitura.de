/**
 * Kleiner Teilchenkasten mit Reaktion A + B → C (Stoßtheorie im Modell):
 * harte Scheiben in 2D, elastische Stöße. Ein Stoß zwischen A und B ist
 * wirksam, wenn die Stoßenergie längs der Verbindungslinie ½·μ·v_n² die
 * Schwelle E_A überschreitet. Für diese Verteilung gilt im Mittel
 * Anteil = e^(−E_A/kT); die Schwelle ist so gewählt, dass bei der
 * Ausgangstemperatur etwa jeder zwanzigste Stoß wirksam ist (E_A = 3·kT).
 *
 * B kann gelöst sein (bewegt sich) oder als Feststoff in Blöcken liegen
 * (Zerteilungsgrad). Der Kern-Teilchenkasten gibt die Stoßenergie nicht
 * heraus, deshalb steht dieser Kasten im eigenen Ordner.
 */

export type Scenario = 'konz' | 'temp' | 'zerteil';
export const SCENARIOS: readonly Scenario[] = ['konz', 'temp', 'zerteil'];

/** Modelltemperaturen (K) */
export const T_BASE = 300;
export const T_HOT = 450;
/** Geschwindigkeitsskala: Standardabweichung einer Komponente bei T_BASE (Einheiten/s, Masse 1) */
export const SIGMA = 90;
/** Schwelle für einen wirksamen Stoß (Energie in Modelleinheiten, Masse 1) */
export const E_A = 3 * SIGMA * SIGMA;
export const BOX_W = 300;
export const BOX_H = 220;
export const RADIUS = 6;

export interface RParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  /** 0 = A, 1 = B, 2 = C (Produkt) */
  kind: 0 | 1 | 2;
  m: number;
  /** fest (Feststoff B) */
  fixed: boolean;
  /** Zeit seit der letzten Reaktion bzw. dem letzten Stoß (für das Aufleuchten) */
  flash: number;
  /** wirksamer (2) oder unwirksamer (1) Stoß zuletzt */
  hit: 0 | 1 | 2;
}

export interface ReactorOptions {
  nA: number;
  nB: number;
  T: number;
  /** 0: B gelöst; 1: ein Block; 4: vier kleine Blöcke */
  blocks: 0 | 1 | 4;
  seed: number;
  /** Schwelle in Vielfachen von kT bei T_BASE (Standard 3) */
  ea?: number;
}

function rng(seed: number): () => number {
  let s = (seed * 2654435761) >>> 0 || 1;
  return () => {
    s ^= s << 13;
    s >>>= 0;
    s ^= s >>> 17;
    s ^= s << 5;
    s >>>= 0;
    return s / 4294967296;
  };
}

/** Wahrscheinlichkeit, dass ein Stoß wirksam ist (Mittelwert über viele Stöße); ea in Vielfachen von kT bei T_BASE */
export function effectiveFraction(T: number, ea = 3): number {
  return Math.exp(-((ea / 3) * E_A) / (SIGMA * SIGMA * (T / T_BASE)));
}

/** Verhältnis der Stoßzahlen bei T2 und T1 (∝ mittlere Geschwindigkeit ∝ √T) */
export function collisionRatio(T1: number, T2: number): number {
  return Math.sqrt(T2 / T1);
}

/** Lage der Feststoffteilchen: ein 4×4-Block oder vier 2×2-Blöcke (gleich viele Teilchen) */
export function solidSites(blocks: 1 | 4): [number, number][] {
  const d = 2 * RADIUS;
  const out: [number, number][] = [];
  const block = (cx: number, cy: number, n: number) => {
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) out.push([cx + (i - (n - 1) / 2) * d, cy + (j - (n - 1) / 2) * d]);
  };
  if (blocks === 1) block(BOX_W / 2, BOX_H / 2, 4);
  else {
    block(BOX_W * 0.27, BOX_H * 0.3, 2);
    block(BOX_W * 0.73, BOX_H * 0.3, 2);
    block(BOX_W * 0.27, BOX_H * 0.72, 2);
    block(BOX_W * 0.73, BOX_H * 0.72, 2);
  }
  return out;
}

export class Reactor {
  readonly particles: RParticle[] = [];
  /** Stöße A–B seit dem Start */
  collisions = 0;
  /** davon wirksam */
  effective = 0;
  time = 0;
  /** Produktteilchen über der Zeit (alle 0,25 s) */
  readonly history: [number, number][] = [[0, 0]];
  readonly T: number;
  /** Energieschwelle für einen wirksamen Stoß */
  readonly threshold: number;
  private readonly random: () => number;
  private nextSample = 0.25;

  constructor(readonly o: ReactorOptions) {
    this.T = o.T;
    this.threshold = ((o.ea ?? 3) / 3) * E_A;
    this.random = rng(o.seed);
    if (o.blocks) {
      for (const [x, y] of solidSites(o.blocks)) this.particles.push({ x, y, vx: 0, vy: 0, kind: 1, m: Infinity, fixed: true, flash: 9, hit: 0 });
    }
    const place = (kind: 0 | 1) => {
      let x = 0;
      let y = 0;
      for (let tries = 0; tries < 80; tries++) {
        x = RADIUS + this.random() * (BOX_W - 2 * RADIUS);
        y = RADIUS + this.random() * (BOX_H - 2 * RADIUS);
        if (this.particles.every((p) => (p.x - x) ** 2 + (p.y - y) ** 2 >= (2 * RADIUS + 2) ** 2)) break;
      }
      const s = this.sigma(1);
      this.particles.push({ x, y, vx: this.gauss() * s, vy: this.gauss() * s, kind, m: 1, fixed: false, flash: 9, hit: 0 });
    };
    for (let i = 0; i < o.nA; i++) place(0);
    if (!o.blocks) for (let i = 0; i < o.nB; i++) place(1);
  }

  private sigma(m: number): number {
    return SIGMA * Math.sqrt(this.T / T_BASE / m);
  }

  private gauss(): number {
    const u = Math.max(1e-12, this.random());
    const v = this.random();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  }

  count(kind: 0 | 1 | 2): number {
    return this.particles.reduce((n, p) => n + (p.kind === kind ? 1 : 0), 0);
  }

  /** Zeitschritt dt (s), in Teilschritte zerlegt */
  step(dt: number): void {
    if (!(dt > 0)) return;
    let vmax = 1;
    for (const p of this.particles) vmax = Math.max(vmax, Math.hypot(p.vx, p.vy));
    const n = Math.min(60, Math.max(1, Math.ceil((vmax * dt) / (0.4 * RADIUS))));
    const h = dt / n;
    for (let k = 0; k < n; k++) this.substep(h);
    for (const p of this.particles) p.flash += dt;
    this.thermostat(dt);
  }

  /**
   * Wärmebad: Wirksame Stöße verbrauchen Bewegungsenergie (die schnellsten
   * Teilchen reagieren). Ohne Ausgleich kühlt der kleine Kasten ab; die
   * Lösung im Versuch steht aber im Wasserbad. Deshalb werden die
   * Geschwindigkeiten sanft auf die mittlere Energie bei T zurückgeführt.
   */
  private thermostat(dt: number): void {
    let e = 0;
    let n = 0;
    for (const p of this.particles) {
      if (p.fixed) continue;
      e += 0.5 * p.m * (p.vx * p.vx + p.vy * p.vy);
      n++;
    }
    if (n === 0 || e <= 0) return;
    const target = (SIGMA * SIGMA * this.T) / T_BASE;
    const f = Math.pow(target / (e / n), Math.min(1, dt * 2) / 2);
    for (const p of this.particles) {
      p.vx *= f;
      p.vy *= f;
    }
  }

  private substep(h: number): void {
    for (const p of this.particles) {
      if (p.fixed) continue;
      p.x += p.vx * h;
      p.y += p.vy * h;
      const r = RADIUS * (p.kind === 2 ? 1.25 : 1);
      if (p.x < r) {
        p.x = 2 * r - p.x;
        p.vx = Math.abs(p.vx);
      } else if (p.x > BOX_W - r) {
        p.x = 2 * (BOX_W - r) - p.x;
        p.vx = -Math.abs(p.vx);
      }
      if (p.y < r) {
        p.y = 2 * r - p.y;
        p.vy = Math.abs(p.vy);
      } else if (p.y > BOX_H - r) {
        p.y = 2 * (BOX_H - r) - p.y;
        p.vy = -Math.abs(p.vy);
      }
    }
    const list = this.particles;
    const gone = new Set<RParticle>();
    for (let i = 0; i < list.length; i++) {
      for (let j = i + 1; j < list.length; j++) {
        const a = list[i]!;
        const b = list[j]!;
        if (gone.has(a) || gone.has(b) || (a.fixed && b.fixed)) continue;
        this.resolve(a, b, gone);
      }
    }
    if (gone.size) {
      for (let i = list.length - 1; i >= 0; i--) if (gone.has(list[i]!)) list.splice(i, 1);
    }
    this.time += h;
    while (this.time >= this.nextSample) {
      this.history.push([this.nextSample, this.count(2)]);
      this.nextSample += 0.25;
    }
  }

  private resolve(a: RParticle, b: RParticle, gone: Set<RParticle>): void {
    const ra = RADIUS * (a.kind === 2 ? 1.25 : 1);
    const rb = RADIUS * (b.kind === 2 ? 1.25 : 1);
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const d2 = dx * dx + dy * dy;
    const min = ra + rb;
    if (d2 >= min * min || d2 === 0) return;
    const d = Math.sqrt(d2);
    const nx = dx / d;
    const ny = dy / d;
    const vn = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
    // Überlappung auflösen (feste Teilchen bewegen sich nicht)
    const overlap = min - d;
    if (a.fixed) {
      b.x += nx * overlap;
      b.y += ny * overlap;
    } else if (b.fixed) {
      a.x -= nx * overlap;
      a.y -= ny * overlap;
    } else {
      const total = a.m + b.m;
      a.x -= nx * overlap * (b.m / total);
      a.y -= ny * overlap * (b.m / total);
      b.x += nx * overlap * (a.m / total);
      b.y += ny * overlap * (a.m / total);
    }
    if (vn >= 0) return;
    const pair = (a.kind === 0 && b.kind === 1) || (a.kind === 1 && b.kind === 0);
    if (pair) {
      this.collisions++;
      const mu = a.fixed ? b.m : b.fixed ? a.m : (a.m * b.m) / (a.m + b.m);
      const energy = 0.5 * mu * vn * vn;
      if (energy >= this.threshold) {
        this.effective++;
        this.react(a.kind === 0 ? a : b, a.kind === 1 ? a : b, gone);
        return;
      }
      a.hit = 1;
      b.hit = 1;
      a.flash = 0;
      b.flash = 0;
    }
    // elastischer Stoß
    if (a.fixed || b.fixed) {
      const p = a.fixed ? b : a;
      const s = a.fixed ? 1 : -1;
      const v = p.vx * nx * s + p.vy * ny * s;
      p.vx -= 2 * v * nx * s;
      p.vy -= 2 * v * ny * s;
      return;
    }
    const total = a.m + b.m;
    const jj = (2 * vn) / total;
    a.vx += jj * b.m * nx;
    a.vy += jj * b.m * ny;
    b.vx -= jj * a.m * nx;
    b.vy -= jj * a.m * ny;
  }

  /** A und B werden zu C (Impuls bleibt erhalten; beim Feststoff fliegt C mit der Geschwindigkeit von A weiter) */
  private react(A: RParticle, B: RParticle, gone: Set<RParticle>): void {
    if (B.fixed) {
      A.kind = 2;
      A.m = 2;
      // vom Feststoff weg
      const dx = A.x - B.x;
      const dy = A.y - B.y;
      const d = Math.hypot(dx, dy) || 1;
      const sp = Math.hypot(A.vx, A.vy) / Math.SQRT2;
      A.vx = (dx / d) * sp;
      A.vy = (dy / d) * sp;
      A.flash = 0;
      A.hit = 2;
      gone.add(B);
      return;
    }
    const m = A.m + B.m;
    A.vx = (A.m * A.vx + B.m * B.vx) / m;
    A.vy = (A.m * A.vy + B.m * B.vy) / m;
    A.x = (A.x + B.x) / 2;
    A.y = (A.y + B.y) / 2;
    A.kind = 2;
    A.m = m;
    A.flash = 0;
    A.hit = 2;
    gone.add(B);
  }
}

/** Ausgangslage und geänderter Kasten je Szenario */
export function scenarioOptions(s: Scenario, seed = 7): [ReactorOptions, ReactorOptions] {
  if (s === 'konz') return [
    { nA: 20, nB: 20, T: T_BASE, blocks: 0, seed },
    { nA: 40, nB: 20, T: T_BASE, blocks: 0, seed: seed + 1 },
  ];
  if (s === 'temp') return [
    { nA: 25, nB: 25, T: T_BASE, blocks: 0, seed },
    { nA: 25, nB: 25, T: T_HOT, blocks: 0, seed },
  ];
  return [
    { nA: 30, nB: 16, T: T_BASE, blocks: 1, seed, ea: 1.5 },
    { nA: 30, nB: 16, T: T_BASE, blocks: 4, seed, ea: 1.5 },
  ];
}

/** Erwartetes Verhältnis der Anfangsgeschwindigkeiten (rechts : links) im Modell */
export function expectedRatio(s: Scenario): number {
  if (s === 'konz') return 2;
  if (s === 'temp') return collisionRatio(T_BASE, T_HOT) * (effectiveFraction(T_HOT) / effectiveFraction(T_BASE));
  // freie Oberfläche: Umfang 4 Blöcke · 8 d gegen 1 Block · 16 d
  return 2;
}
