/**
 * Teilchen-Ebene: ein zweidimensionaler Gasraum mit Methan, Halogen,
 * Radikalen und Produkten. Reaktionen geschehen nur bei Stößen und nur nach
 * den Schritten des Mechanismus (kein Ein-Schritt-Austausch CH₄ + X₂).
 * Licht spaltet X₂-Moleküle (Startschritt), Radikal + Radikal bricht die
 * Kette ab. Reproduzierbar (eigener Zufallsgenerator mit Startwert).
 *
 * Koordinaten in Modelleinheiten: Breite 1, Höhe `aspect`.
 */
import type { Halogen } from './model';

export type PKind = 'CH4' | 'X2' | 'X' | 'CH3' | 'HX' | 'CH3X' | 'CH2X' | 'CH2X2' | 'C2H6';
export const P_KINDS: readonly PKind[] = ['CH4', 'X2', 'X', 'CH3', 'HX', 'CH3X', 'CH2X', 'CH2X2', 'C2H6'];

export function isRadicalKind(k: PKind): boolean {
  return k === 'X' || k === 'CH3' || k === 'CH2X';
}

/** Atome je Teilchenart: [C, H, X]. */
export const P_ATOMS: Record<PKind, [number, number, number]> = {
  CH4: [1, 4, 0],
  X2: [0, 0, 2],
  X: [0, 0, 1],
  CH3: [1, 3, 0],
  HX: [0, 1, 1],
  CH3X: [1, 3, 1],
  CH2X: [1, 2, 1],
  CH2X2: [1, 2, 2],
  C2H6: [2, 6, 0],
};

/** Radius in Modelleinheiten. */
export const P_RADIUS: Record<PKind, number> = {
  CH4: 0.022,
  X2: 0.024,
  X: 0.016,
  CH3: 0.02,
  HX: 0.019,
  CH3X: 0.025,
  CH2X: 0.024,
  CH2X2: 0.027,
  C2H6: 0.027,
};

export type EventKind = 'start' | 'chain1' | 'chain2' | 'term' | 'multi' | 'bounce';

export interface ReactorEvent {
  kind: EventKind;
  x: number;
  y: number;
  /** Alter in s */
  age: number;
  /** Text der Teilgleichung (Platzhalter X für das Halogen) */
  equation: string;
}

export interface PParticle {
  id: number;
  kind: PKind;
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  spin: number;
  /** Zeit seit der letzten Umwandlung (für das Aufleuchten) */
  fresh: number;
}

/** Wahrscheinlichkeit, dass ein Stoß X· + CH₄ zum Kettenschritt 1 führt (Modell). */
export const HIT_CHAIN1: Record<Halogen, number> = { F: 1, Cl: 0.45, Br: 0.03, I: 0 };
/** Stoß CH₃· + X₂ → CH₃X + X· (Modell). */
export const HIT_CHAIN2: Record<Halogen, number> = { F: 1, Cl: 0.9, Br: 0.9, I: 0.9 };
/** Startschritte je X₂-Molekül und Sekunde bei voller Lichtstärke (Modell). */
export const LIGHT_SPLIT: Record<Halogen, number> = { F: 0.01, Cl: 0.01, Br: 0.015, I: 0.02 };
/** Startschritte ohne Licht (nur Fluor, Modell). */
export const DARK_SPLIT: Record<Halogen, number> = { F: 0.006, Cl: 0, Br: 0, I: 0 };

export interface ReactorOptions {
  halogen: Halogen;
  /** n(X₂) : n(CH₄) */
  ratio: number;
  /** Gesamtzahl der Moleküle am Anfang */
  total?: number;
  /** Seitenverhältnis Höhe/Breite */
  aspect?: number;
  seed?: number;
  /** Mehrfachsubstitution zulassen (X· greift CH₃X an) */
  multi?: boolean;
  /** nur Methan (kein Halogen) bzw. nur Halogen (Methan wird später zugegeben) */
  only?: 'mix' | 'ch4' | 'x2';
}

export class Reactor {
  readonly particles: PParticle[] = [];
  readonly events: ReactorEvent[] = [];
  readonly halogen: Halogen;
  readonly aspect: number;
  readonly multi: boolean;
  t = 0;
  /** absorbierte Lichtquanten = Startschritte */
  photons = 0;
  /** Lichtquanten, die durch den Gasraum gingen, ohne absorbiert zu werden */
  passed = 0;
  chain1 = 0;
  chain2 = 0;
  terms = 0;
  private nextId = 1;
  private state: number;
  private photonDebt = 0.6;
  private passDebt = 0;

  constructor(o: ReactorOptions) {
    this.halogen = o.halogen;
    this.aspect = o.aspect ?? 0.62;
    this.multi = o.multi !== false;
    this.state = ((o.seed ?? 7) * 2654435761) >>> 0 || 1;
    const total = o.total ?? 44;
    const nM = o.only === 'x2' ? 0 : o.only === 'ch4' ? total : Math.round(total / (1 + o.ratio));
    const nX = o.only === 'ch4' ? 0 : o.only === 'x2' ? Math.round((total * o.ratio) / (1 + o.ratio)) : total - nM;
    for (let i = 0; i < nM; i++) this.spawn('CH4');
    for (let i = 0; i < nX; i++) this.spawn('X2');
  }

  /** Zufallszahl 0…1 (xorshift32). */
  random(): number {
    let s = this.state;
    s ^= s << 13;
    s >>>= 0;
    s ^= s >>> 17;
    s ^= s << 5;
    s >>>= 0;
    this.state = s;
    return s / 4294967296;
  }

  /** Neues Teilchen an freier Stelle. */
  spawn(kind: PKind): PParticle {
    const r = P_RADIUS[kind];
    let x = 0.5;
    let y = this.aspect / 2;
    for (let tries = 0; tries < 80; tries++) {
      x = r + this.random() * (1 - 2 * r);
      y = r + this.random() * (this.aspect - 2 * r);
      if (this.particles.every((p) => (p.x - x) ** 2 + (p.y - y) ** 2 > (P_RADIUS[p.kind] + r + 0.004) ** 2)) break;
    }
    const a = this.random() * Math.PI * 2;
    const v = 0.26 + this.random() * 0.14;
    const p: PParticle = { id: this.nextId++, kind, x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, angle: this.random() * Math.PI * 2, spin: (this.random() - 0.5) * 2, fresh: 9 };
    this.particles.push(p);
    return p;
  }

  count(kind: PKind): number {
    let n = 0;
    for (const p of this.particles) if (p.kind === kind) n++;
    return n;
  }

  radicals(): number {
    return this.particles.filter((p) => isRadicalKind(p.kind)).length;
  }

  /** Atombilanz [C, H, X] über alle Teilchen. */
  atoms(): [number, number, number] {
    const out: [number, number, number] = [0, 0, 0];
    for (const p of this.particles) {
      const a = P_ATOMS[p.kind];
      out[0] += a[0];
      out[1] += a[1];
      out[2] += a[2];
    }
    return out;
  }

  /** Produktmoleküle mit Halogen am Kohlenstoff. */
  products(): number {
    return this.count('CH3X') + this.count('CH2X2');
  }

  /** Kettenlänge: Kettenschritte 1 je Radikal aus dem Start. */
  chainLength(): number {
    return this.photons > 0 ? this.chain1 / (2 * this.photons) : 0;
  }

  /** Lichtblitz: sofort `n` X₂-Moleküle spalten (falls vorhanden). Gibt die Zahl der Spaltungen zurück. */
  flash(n: number): number {
    let done = 0;
    for (let i = 0; i < n; i++) {
      const list = this.particles.filter((p) => p.kind === 'X2');
      if (list.length === 0) break;
      this.split(list[Math.floor(this.random() * list.length)]!);
      done++;
    }
    return done;
  }

  /** Methan zugeben (Versuch „erst Halogen belichten“). */
  addMethane(n: number): void {
    for (let i = 0; i < n; i++) this.spawn('CH4');
  }

  private event(kind: EventKind, x: number, y: number, equation: string): void {
    this.events.push({ kind, x, y, age: 0, equation });
    if (this.events.length > 40) this.events.shift();
  }

  /** Lichtstart: ein X₂ wird gespalten. */
  private split(p: PParticle): void {
    const r = P_RADIUS.X;
    const nx = Math.cos(p.angle);
    const ny = Math.sin(p.angle);
    p.kind = 'X';
    p.fresh = 0;
    const q = this.spawnAt('X', p.x + nx * r * 2.2, p.y + ny * r * 2.2);
    q.vx = p.vx + nx * 0.08;
    q.vy = p.vy + ny * 0.08;
    p.vx -= nx * 0.08;
    p.vy -= ny * 0.08;
    p.x -= nx * r;
    p.y -= ny * r;
    this.photons++;
    this.event('start', p.x, p.y, 'X2 → 2 X·');
  }

  private spawnAt(kind: PKind, x: number, y: number): PParticle {
    const r = P_RADIUS[kind];
    const p: PParticle = {
      id: this.nextId++,
      kind,
      x: Math.min(1 - r, Math.max(r, x)),
      y: Math.min(this.aspect - r, Math.max(r, y)),
      vx: 0,
      vy: 0,
      angle: this.random() * Math.PI * 2,
      spin: (this.random() - 0.5) * 2,
      fresh: 0,
    };
    this.particles.push(p);
    return p;
  }

  /**
   * Reaktion beim Stoß von a und b. Gibt true zurück, wenn etwas geschah.
   * Regeln (nur Elementarschritte des Mechanismus):
   * X· + CH₄ → HX + CH₃·; CH₃· + X₂ → CH₃X + X·; X· + CH₃X → HX + CH₂X·;
   * CH₂X· + X₂ → CH₂X₂ + X·; Radikal + Radikal → Abbruch.
   */
  private react(a: PParticle, b: PParticle): boolean {
    const x = this.halogen;
    const pair = (k1: PKind, k2: PKind): [PParticle, PParticle] | null => (a.kind === k1 && b.kind === k2 ? [a, b] : b.kind === k1 && a.kind === k2 ? [b, a] : null);
    const mx = (a.x + b.x) / 2;
    const my = (a.y + b.y) / 2;
    let m = pair('X', 'CH4');
    if (m) {
      if (this.random() >= HIT_CHAIN1[x]) return false;
      m[0].kind = 'HX';
      m[1].kind = 'CH3';
      m[0].fresh = m[1].fresh = 0;
      this.chain1++;
      this.event('chain1', mx, my, 'X· + CH4 → HX + CH3·');
      return true;
    }
    m = pair('CH3', 'X2');
    if (m) {
      if (this.random() >= HIT_CHAIN2[x]) return false;
      m[0].kind = 'CH3X';
      m[1].kind = 'X';
      m[0].fresh = m[1].fresh = 0;
      this.chain2++;
      this.event('chain2', mx, my, 'CH3· + X2 → CH3X + X·');
      return true;
    }
    if (this.multi) {
      m = pair('X', 'CH3X');
      if (m) {
        if (this.random() >= HIT_CHAIN1[x] * 0.75) return false;
        m[0].kind = 'HX';
        m[1].kind = 'CH2X';
        m[0].fresh = m[1].fresh = 0;
        this.chain1++;
        this.event('multi', mx, my, 'X· + CH3X → HX + CH2X·');
        return true;
      }
      m = pair('CH2X', 'X2');
      if (m) {
        if (this.random() >= HIT_CHAIN2[x]) return false;
        m[0].kind = 'CH2X2';
        m[1].kind = 'X';
        m[0].fresh = m[1].fresh = 0;
        this.chain2++;
        this.event('multi', mx, my, 'CH2X· + X2 → CH2X2 + X·');
        return true;
      }
    }
    if (isRadicalKind(a.kind) && isRadicalKind(b.kind)) {
      const kinds = [a.kind, b.kind].sort().join('+');
      let product: PKind;
      let eq: string;
      if (kinds === 'X+X') {
        product = 'X2';
        eq = 'X· + X· → X2';
      } else if (kinds === 'CH3+CH3') {
        product = 'C2H6';
        eq = 'CH3· + CH3· → C2H6';
      } else if (kinds === 'CH3+X') {
        product = 'CH3X';
        eq = 'CH3· + X· → CH3X';
      } else if (kinds === 'CH2X+X') {
        product = 'CH2X2';
        eq = 'CH2X· + X· → CH2X2';
      } else {
        // CH₂X· + CH₃· bzw. CH₂X· + CH₂X· (selten): als Ethan-Abkömmling nicht modelliert, Teilchen prallen ab
        return false;
      }
      a.kind = product;
      a.fresh = 0;
      a.vx = (a.vx + b.vx) / 2;
      a.vy = (a.vy + b.vy) / 2;
      a.x = mx;
      a.y = my;
      this.particles.splice(this.particles.indexOf(b), 1);
      this.terms++;
      this.event('term', mx, my, eq);
      return true;
    }
    return false;
  }

  /**
   * Zeitschritt. `light` 0…1 ist die Lichtstärke. Feste Unterteilung in
   * Schritte von höchstens 1/120 s.
   */
  step(dt: number, light: number): void {
    const n = Math.max(1, Math.ceil(dt / (1 / 120)));
    const h = dt / n;
    for (let i = 0; i < n; i++) this.substep(h, light);
  }

  private substep(h: number, light: number): void {
    this.t += h;
    const x = this.halogen;
    // Startschritte: Licht wird von X₂ absorbiert
    const nX2 = this.count('X2');
    const rate = (LIGHT_SPLIT[x] * light + DARK_SPLIT[x]) * nX2;
    this.photonDebt += rate * h;
    // Lichtquanten ohne Halogen gehen durch (nur fürs Zählen in „nur Methan“)
    if (nX2 === 0 && light > 0) {
      this.passDebt += 0.6 * light * h;
      while (this.passDebt >= 1) {
        this.passDebt -= 1;
        this.passed++;
      }
    }
    while (this.photonDebt >= 1) {
      this.photonDebt -= 1;
      const list = this.particles.filter((p) => p.kind === 'X2');
      if (list.length === 0) break;
      this.split(list[Math.floor(this.random() * list.length)]!);
    }
    // Bewegung und Wände
    for (const p of this.particles) {
      p.x += p.vx * h;
      p.y += p.vy * h;
      p.angle += p.spin * h;
      p.fresh += h;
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
    // Stöße
    const list = this.particles;
    for (let i = 0; i < list.length; i++) {
      for (let j = i + 1; j < list.length; j++) {
        const a = list[i]!;
        const b = list[j]!;
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const rr = P_RADIUS[a.kind] + P_RADIUS[b.kind];
        const d2 = dx * dx + dy * dy;
        if (d2 >= rr * rr || d2 === 0) continue;
        const d = Math.sqrt(d2);
        const nx = dx / d;
        const ny = dy / d;
        const vn = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
        if (vn >= 0) continue;
        if (this.react(a, b)) {
          // Teilchen b kann entfernt worden sein: Schleife ab j neu prüfen
          if (!list.includes(b)) j--;
          continue;
        }
        // elastischer Stoß (gleiche Massen)
        a.vx += vn * nx;
        a.vy += vn * ny;
        b.vx -= vn * nx;
        b.vy -= vn * ny;
      }
    }
    for (const e of this.events) e.age += h;
    while (this.events.length > 0 && this.events[0]!.age > 3) this.events.shift();
  }
}
