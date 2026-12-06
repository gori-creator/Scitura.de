/**
 * Teilchenbewegung im Kasten (Teilchenmodell, Diffusion, Stoßtheorie):
 * viele Teilchen als harte Scheiben mit elastischen Stößen untereinander und
 * an den Wänden. Die Geschwindigkeiten folgen der Temperatur (v ∝ √(T/m),
 * Startwerte nach Maxwell-Boltzmann in 2D) und sind mit `seed` reproduzierbar.
 *
 * Für gleichmäßige Abläufe mit `FixedStepper` aus dem Kern schrittweise
 * rechnen (`box.step(dt)` mit festem dt).
 */
import { seededRandom } from '../../anim';
import { offscreenCanvas } from '../../sprites';
import { drawSphere, labelColorOn, type ChemTheme } from './atoms';
import { atomColor, type AtomColors } from './colors';

export interface ParticleSpecies {
  /** Elementsymbol (bestimmt die Farbe), z. B. „O“ oder „Na“ */
  symbol: string;
  /** Anzahl */
  count: number;
  /** Radius in px */
  radius: number;
  /** Masse (relativ, z. B. in u) */
  mass: number;
  /** Beschriftung auf der Kugel (ohne Angabe keine) */
  label?: string;
  /** Feste Farbe statt der Atomfarbe (z. B. eine Themefarbe) */
  color?: string;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  m: number;
  /** Index der Teilchensorte */
  kind: number;
}

export interface ParticleBoxOptions {
  width: number;
  height: number;
  species: readonly ParticleSpecies[];
  /** Temperatur in K */
  temperature: number;
  seed: number;
  /** Mittlere Geschwindigkeitsskala in px/s für Masse 1 bei 300 K (Standard 120) */
  speedScale?: number;
  /** Stöße zwischen Teilchen (Standard ja); aus = ideales Gas ohne Teilchenstöße */
  collisions?: boolean;
}

export class ParticleBox {
  readonly particles: Particle[] = [];
  readonly species: readonly ParticleSpecies[];
  width: number;
  height: number;
  /** Teilchenstöße seit dem Anlegen */
  collisionCount = 0;
  private readonly scale: number;
  private readonly withCollisions: boolean;
  private readonly random: () => number;

  constructor(o: ParticleBoxOptions) {
    this.width = o.width;
    this.height = o.height;
    this.species = o.species;
    this.scale = o.speedScale ?? 120;
    this.withCollisions = o.collisions !== false;
    this.random = seededRandom(o.seed);
    o.species.forEach((s, kind) => {
      for (let k = 0; k < s.count; k++) this.particles.push(this.place(s, kind, o.temperature));
    });
  }

  /** Normalverteilte Zufallszahl (Box-Muller). */
  private gauss(): number {
    const u = Math.max(1e-12, this.random());
    const v = this.random();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  }

  /** Neues Teilchen ohne Überlappung (bis zu 60 Versuche). */
  private place(s: ParticleSpecies, kind: number, temperature: number): Particle {
    const r = s.radius;
    let x = 0;
    let y = 0;
    for (let tries = 0; tries < 60; tries++) {
      x = r + this.random() * Math.max(0, this.width - 2 * r);
      y = r + this.random() * Math.max(0, this.height - 2 * r);
      if (this.particles.every((p) => (p.x - x) ** 2 + (p.y - y) ** 2 >= (p.r + r) ** 2)) break;
    }
    const sigma = this.sigma(temperature, s.mass);
    return { x, y, vx: this.gauss() * sigma, vy: this.gauss() * sigma, r, m: s.mass, kind };
  }

  /** Standardabweichung einer Geschwindigkeitskomponente bei T für Masse m. */
  private sigma(temperature: number, mass: number): number {
    return this.scale * Math.sqrt(Math.max(0, temperature) / 300 / mass);
  }

  /** Gesamte Bewegungsenergie Σ ½ m v² (in Modelleinheiten). */
  kineticEnergy(): number {
    return this.particles.reduce((s, p) => s + 0.5 * p.m * (p.vx * p.vx + p.vy * p.vy), 0);
  }

  /** Temperatur aus der mittleren Bewegungsenergie (2D: ⟨½ m v²⟩ = k·T). */
  temperature(): number {
    const n = this.particles.length;
    if (n === 0) return 0;
    return (300 * (this.kineticEnergy() / n)) / (this.scale * this.scale);
  }

  /** Mittlerer Geschwindigkeitsbetrag (px/s), optional nur einer Sorte. */
  meanSpeed(kind?: number): number {
    const list = kind === undefined ? this.particles : this.particles.filter((p) => p.kind === kind);
    if (list.length === 0) return 0;
    return list.reduce((s, p) => s + Math.hypot(p.vx, p.vy), 0) / list.length;
  }

  /** Neue Temperatur: alle Geschwindigkeiten mit √(T_neu/T_alt) strecken. */
  setTemperature(temperature: number): void {
    const now = this.temperature();
    if (now <= 0) {
      // Alles stand still: neu auslosen
      for (const p of this.particles) {
        const sigma = this.sigma(temperature, p.m);
        p.vx = this.gauss() * sigma;
        p.vy = this.gauss() * sigma;
      }
      return;
    }
    const f = Math.sqrt(Math.max(0, temperature) / now);
    for (const p of this.particles) {
      p.vx *= f;
      p.vy *= f;
    }
  }

  /** Kastengröße ändern; Teilchen außerhalb werden hineingeschoben. */
  resize(width: number, height: number): void {
    this.width = width;
    this.height = height;
    for (const p of this.particles) {
      p.x = Math.min(Math.max(p.x, p.r), Math.max(p.r, width - p.r));
      p.y = Math.min(Math.max(p.y, p.r), Math.max(p.r, height - p.r));
    }
  }

  /** Zeitschritt dt (s); intern in Teilschritte zerlegt, damit kein Teilchen durch ein anderes springt. */
  step(dt: number): void {
    if (!(dt > 0)) return;
    let vmax = 0;
    let rmin = Infinity;
    for (const p of this.particles) {
      vmax = Math.max(vmax, Math.hypot(p.vx, p.vy));
      rmin = Math.min(rmin, p.r);
    }
    const n = Math.min(50, Math.max(1, Math.ceil((vmax * dt) / (0.5 * (Number.isFinite(rmin) ? rmin : 1)))));
    const h = dt / n;
    for (let k = 0; k < n; k++) this.substep(h);
  }

  private substep(h: number): void {
    const W = this.width;
    const H = this.height;
    for (const p of this.particles) {
      p.x += p.vx * h;
      p.y += p.vy * h;
      if (p.x < p.r) {
        p.x = 2 * p.r - p.x;
        p.vx = Math.abs(p.vx);
      } else if (p.x > W - p.r) {
        p.x = 2 * (W - p.r) - p.x;
        p.vx = -Math.abs(p.vx);
      }
      if (p.y < p.r) {
        p.y = 2 * p.r - p.y;
        p.vy = Math.abs(p.vy);
      } else if (p.y > H - p.r) {
        p.y = 2 * (H - p.r) - p.y;
        p.vy = -Math.abs(p.vy);
      }
    }
    if (this.withCollisions) this.collide();
  }

  /** Stöße über ein Gitter (Zellgröße = größter Durchmesser). */
  private collide(): void {
    const list = this.particles;
    let rmax = 0;
    for (const p of list) rmax = Math.max(rmax, p.r);
    const cell = Math.max(1, 2 * rmax);
    const cols = Math.max(1, Math.ceil(this.width / cell));
    const rows = Math.max(1, Math.ceil(this.height / cell));
    const grid = new Map<number, number[]>();
    list.forEach((p, i) => {
      const cx = Math.min(cols - 1, Math.max(0, Math.floor(p.x / cell)));
      const cy = Math.min(rows - 1, Math.max(0, Math.floor(p.y / cell)));
      const key = cy * cols + cx;
      const bucket = grid.get(key);
      if (bucket) bucket.push(i);
      else grid.set(key, [i]);
    });
    list.forEach((p, i) => {
      const cx = Math.min(cols - 1, Math.max(0, Math.floor(p.x / cell)));
      const cy = Math.min(rows - 1, Math.max(0, Math.floor(p.y / cell)));
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          const x = cx + dx;
          const y = cy + dy;
          if (x < 0 || y < 0 || x >= cols || y >= rows) continue;
          const bucket = grid.get(y * cols + x);
          if (!bucket) continue;
          for (const j of bucket) if (j > i) this.resolve(p, list[j]!);
        }
      }
    });
  }

  /** Elastischer Stoß zweier Scheiben (Impuls und Energie bleiben erhalten). */
  private resolve(a: Particle, b: Particle): void {
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const dist2 = dx * dx + dy * dy;
    const min = a.r + b.r;
    if (dist2 >= min * min || dist2 === 0) return;
    const dist = Math.sqrt(dist2);
    const nx = dx / dist;
    const ny = dy / dist;
    // Überlappung aufheben (nach Masse verteilt)
    const overlap = min - dist;
    const total = a.m + b.m;
    a.x -= nx * overlap * (b.m / total);
    a.y -= ny * overlap * (b.m / total);
    b.x += nx * overlap * (a.m / total);
    b.y += ny * overlap * (a.m / total);
    const vn = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
    if (vn >= 0) return; // entfernen sich schon
    const j = (2 * vn) / total;
    a.vx += j * b.m * nx;
    a.vy += j * b.m * ny;
    b.vx -= j * a.m * nx;
    b.vy -= j * a.m * ny;
    this.collisionCount++;
  }
}

export interface ParticleDrawOptions {
  /** Lage der linken oberen Ecke des Kastens */
  x: number;
  y: number;
  colors: AtomColors;
  theme: ChemTheme;
  /** Geräte-Pixelverhältnis für die vorab gerenderten Kugeln (Standard 2) */
  dpr?: number;
  /** Kastenrand zeichnen (Standard ja) */
  frame?: boolean;
}

const spriteCache = new Map<string, HTMLCanvasElement>();

/** Kugel als vorab gerendertes Bild (viele Teilchen je Bild). */
function sphereSprite(color: string, r: number, dark: boolean, dpr: number, label: string | undefined, theme: ChemTheme): HTMLCanvasElement {
  const key = `${color}|${r.toFixed(2)}|${dark ? 1 : 0}|${dpr}|${label ?? ''}|${theme.font}`;
  let hit = spriteCache.get(key);
  if (!hit) {
    if (spriteCache.size > 64) spriteCache.clear();
    const size = r * 2 + 2;
    const { canvas, g } = offscreenCanvas(size, size, dpr);
    drawSphere(g, size / 2, size / 2, r, color, { dark });
    if (label && r >= 7) {
      const fs = Math.max(7, Math.min(r * 0.85, 22));
      g.font = `600 ${fs}px ${theme.font}`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillStyle = labelColorOn(color, theme);
      g.fillText(label, size / 2, size / 2 + fs * 0.05);
    }
    spriteCache.set(key, canvas);
    hit = canvas;
  }
  return hit;
}

/** Zeichnet den Kasten mit allen Teilchen. */
export function drawParticleBox(g: CanvasRenderingContext2D, box: ParticleBox, o: ParticleDrawOptions): void {
  const t = o.theme;
  const dpr = o.dpr ?? 2;
  if (o.frame !== false) {
    g.save();
    g.strokeStyle = t.axis;
    g.lineWidth = 2;
    g.strokeRect(o.x - 1, o.y - 1, box.width + 2, box.height + 2);
    g.restore();
  }
  for (const p of box.particles) {
    const s = box.species[p.kind]!;
    const color = s.color ?? atomColor(o.colors, s.symbol);
    const img = sphereSprite(color, p.r, t.dark, dpr, s.label, t);
    const size = p.r * 2 + 2;
    g.drawImage(img, o.x + p.x - size / 2, o.y + p.y - size / 2, size, size);
  }
}
