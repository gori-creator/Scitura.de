import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  ATOM_COLORS_FALLBACK,
  atomColor,
  chargeBadgeOffset,
  chargeColor,
  convexHull,
  crystalColor,
  CRYSTAL_COLORS,
  cubePolyhedron,
  drawAtom,
  drawChargeBadge,
  drawCrystalSolid,
  drawIon,
  drawSphere,
  drawWaterMolecule,
  hydrationShell,
  ionCharge,
  ionColor,
  ionRadiusPm,
  labelColorOn,
  polyatomicParts,
  polyatomicRadius,
  POLYATOMIC_ION_SHAPES,
  POLYATOMIC_IONS,
  prismPolyhedron,
  projectPolyhedron,
  SMALL_ION_RADIUS,
  WATER_HALF_ANGLE,
  waterHydrogens,
  type AtomColors,
  type ChemTheme,
} from '../src/sim-core/chem';
import { contrastRatio } from '../src/sim-core/draw';
import { quantizeRadius, spriteScale } from '../src/sim-core/chem/draw/sprite-cache';

const css = readFileSync(new URL('../src/styles/global.css', import.meta.url), 'utf8');

const LIGHT: ChemTheme = { dark: false, bg: '#ffffff', text: '#1d2433', muted: '#5b6473', axis: '#333333', grid: '#dddddd', font: 'sans-serif', series: ['#2c5fd6', '#cc3f76', '#0f6544', '#b8600c', '#7052dc', '#0a7d96'] };
const DARK: ChemTheme = { dark: true, bg: '#11161f', text: '#e6e9ef', muted: '#9aa3b2', axis: '#c0c6d0', grid: '#2a3140', font: 'sans-serif', series: ['#78a0fa', '#f283ad', '#3fae7f', '#e8a650', '#a68cf2', '#4cc0d6'] };

/** Farbton 0…360° einer Hex-Farbe. */
function hue(hex: string): number {
  const n = parseInt(hex.slice(1), 16);
  const r = ((n >> 16) & 255) / 255;
  const g = ((n >> 8) & 255) / 255;
  const b = (n & 255) / 255;
  const max = Math.max(r, g, b);
  const d = max - Math.min(r, g, b);
  if (d === 0) return 0;
  const h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return (h * 60 + 360) % 360;
}

/** Zeichenflächen-Attrappe: zählt save/restore, merkt sich Kreise und Texte. */
function mockCanvas() {
  const arcs: { x: number; y: number; r: number }[] = [];
  const texts: string[] = [];
  let depth = 0;
  let minDepth = 0;
  // wie eine echte Zeichenfläche: restore() stellt die Deckkraft wieder her
  const stack: number[] = [];
  const gradient = { addColorStop: () => {} };
  const fn = () => {};
  const target: Record<string, unknown> = {
    globalAlpha: 1,
    fillStyle: '#000',
    strokeStyle: '#000',
    lineWidth: 1,
    font: '10px sans-serif',
    save: () => {
      depth++;
      stack.push(target.globalAlpha as number);
    },
    restore: () => {
      depth--;
      target.globalAlpha = stack.pop() ?? 1;
      minDepth = Math.min(minDepth, depth);
    },
    arc: (x: number, y: number, r: number) => arcs.push({ x, y, r }),
    fillText: (t: string) => texts.push(t),
    strokeText: (t: string) => texts.push(`stroke:${t}`),
    measureText: (t: string) => ({ width: t.length * 6 }),
    createRadialGradient: () => gradient,
    createLinearGradient: () => gradient,
  };
  const g = new Proxy(target, {
    get: (o, k: string) => (k in o ? o[k] : fn),
    set: (o, k: string, v) => {
      o[k] = v;
      return true;
    },
  }) as unknown as CanvasRenderingContext2D;
  return { g, arcs, texts, depth: () => depth, minDepth: () => minDepth, alpha: () => target.globalAlpha as number };
}

describe('Ionenfarbe Cu²⁺', () => {
  it('Cu²⁺ hat eine eigene Farbe, das Metall Cu bleibt grau', () => {
    const c: AtomColors = { ...ATOM_COLORS_FALLBACK };
    expect(ionColor(c, 'Cu', 2)).toBe(c.cu2);
    expect(ionColor(c, 'Cu', 0)).toBe(c.metal);
    expect(ionColor(c, 'Cu', 1)).toBe(c.metal);
    expect(atomColor(c, 'Cu')).toBe(c.metal);
    expect(ionColor(c, 'Na', 1)).toBe(atomColor(c, 'Na'));
  });

  it('ist in hell und dunkel blau-türkis (Farbton 190–215°) und unterscheidbar von Edelgas und Metall', () => {
    const light = /--atom-cu2:\s*(#[0-9a-f]{6});/.exec(css)![1]!;
    const dark = [...css.matchAll(/--atom-cu2:\s*(#[0-9a-f]{6});/g)].map((m) => m[1]!)[1]!;
    const nobleDark = [...css.matchAll(/--atom-noble:\s*(#[0-9a-f]{6});/g)].map((m) => m[1]!)[1]!;
    for (const [cu, noble] of [
      [light, ATOM_COLORS_FALLBACK.noble],
      [dark, nobleDark],
    ] as const) {
      expect(hue(cu)).toBeGreaterThanOrEqual(190);
      expect(hue(cu)).toBeLessThanOrEqual(215);
      // deutlich anderer Farbton als die türkisen Edelgase
      expect(Math.abs(hue(cu) - hue(noble))).toBeGreaterThan(5);
    }
  });
});

describe('Vorgerenderte Bilder', () => {
  it('ohne DOM wird direkt gezeichnet', () => {
    expect(spriteScale(mockCanvas().g)).toBeNull();
  });

  it('runden den Radius so, dass die Abweichung höchstens 1,6 % beträgt (ab 2 px)', () => {
    for (let r = 2; r < 120; r += 0.37) {
      const q = quantizeRadius(r);
      expect(Math.abs(q - r) / r, String(r)).toBeLessThanOrEqual(0.0625 + 1e-9);
      if (r >= 8) expect(Math.abs(q - r) / r, String(r)).toBeLessThanOrEqual(0.016);
    }
  });
});

describe('Kugel und Atom (Stil A)', () => {
  it('drawSphere bleibt im Radius und gibt save/restore paarweise frei', () => {
    const m = mockCanvas();
    drawSphere(m.g, 50, 40, 20, '#dc3129', { dark: false, alpha: 0.5 });
    expect(m.depth()).toBe(0);
    expect(m.minDepth()).toBe(0);
    expect(m.alpha()).toBe(1);
    // Kreise im Weltmaß (der Fensterreflex liegt in verschobenen Koordinaten um 0/0)
    const world = m.arcs.filter((a) => a.x !== 0 || a.y !== 0);
    expect(world.length).toBeGreaterThanOrEqual(3);
    for (const a of world) expect(Math.hypot(a.x - 50, a.y - 40) + a.r).toBeLessThanOrEqual(20 + 1e-9);
  });

  it('drawSphere zeichnet nichts bei Radius 0 oder NaN', () => {
    const m = mockCanvas();
    drawSphere(m.g, 0, 0, 0, '#fff', { dark: false });
    drawSphere(m.g, 0, 0, Number.NaN, '#fff', { dark: false });
    expect(m.arcs).toHaveLength(0);
  });

  it('große Ionen: Symbol und Ladungsabzeichen', () => {
    const m = mockCanvas();
    drawAtom(m.g, { symbol: 'Na', charge: 1, x: 0, y: 0, radius: 20, scale: 1, colors: ATOM_COLORS_FALLBACK, theme: LIGHT });
    expect(m.texts).toContain('Na');
    expect(m.texts).toContain('+');
    expect(m.depth()).toBe(0);
  });

  it(`kleine Ionen (r < ${SMALL_ION_RADIUS} px): Vorzeichen mittig mit Kontur, kein Symbol`, () => {
    const m = mockCanvas();
    drawAtom(m.g, { symbol: 'Cl', charge: -1, x: 0, y: 0, radius: SMALL_ION_RADIUS - 1, scale: 1, colors: ATOM_COLORS_FALLBACK, theme: LIGHT });
    expect(m.texts).not.toContain('Cl');
    expect(m.texts).toContain('stroke:−');
    expect(m.texts).toContain('−');
    // feiner Ring in Ladungsfarbe außen um die Kugel
    expect(m.arcs.some((a) => Math.abs(a.r - SMALL_ION_RADIUS) < 1e-9)).toBe(true);
  });

  it('Deckkraft wird nach dem Zeichnen zurückgesetzt', () => {
    const m = mockCanvas();
    drawAtom(m.g, { symbol: 'Cu', charge: 2, x: 0, y: 0, radius: 15, scale: 1, colors: ATOM_COLORS_FALLBACK, theme: DARK, alpha: 0.3 });
    expect(m.alpha()).toBe(1);
    expect(m.depth()).toBe(0);
  });

  it('Schrift auf dem Ladungsabzeichen ist in hell und dunkel lesbar (Kontrast ≥ 3)', () => {
    for (const t of [LIGHT, DARK])
      for (const q of [1, -1]) {
        const fill = chargeColor(q, t);
        expect(contrastRatio(labelColorOn(fill, t), fill)!).toBeGreaterThanOrEqual(3);
      }
    const m = mockCanvas();
    drawChargeBadge(m.g, 0, 0, -2, 8, DARK);
    expect(m.texts).toContain('2−');
  });

  it('Symbole auf allen Atomfarben bleiben lesbar (Kontrast ≥ 3)', () => {
    for (const t of [LIGHT, DARK])
      for (const color of Object.values(ATOM_COLORS_FALLBACK)) expect(contrastRatio(labelColorOn(color, t), color)!, color).toBeGreaterThanOrEqual(3);
  });
});

describe('Mehratomige Ionen', () => {
  it('decken die zusammengesetzten Ionen der Sek I ab, Ladungen stimmen mit POLYATOMIC_IONS überein', () => {
    for (const p of POLYATOMIC_IONS) {
      const shape = POLYATOMIC_ION_SHAPES[p.formula];
      expect(shape, p.formula).toBeDefined();
      expect(shape!.charge).toBe(p.charge);
      expect(ionCharge(p.formula)).toBe(p.charge);
    }
    expect(ionCharge('H3O')).toBe(1);
    expect(ionCharge('Na', 1)).toBe(1);
  });

  it('haben die richtige Atomzahl und Gestalt (Tetraeder 109,5°, trigonal-planar 120°)', () => {
    const angles = (dirs: readonly [number, number, number][]) => {
      const out: number[] = [];
      for (let i = 0; i < dirs.length; i++)
        for (let j = i + 1; j < dirs.length; j++) {
          const a = dirs[i]!;
          const b = dirs[j]!;
          out.push((Math.acos(a[0] * b[0] + a[1] * b[1] + a[2] * b[2]) * 180) / Math.PI);
        }
      return out;
    };
    for (const id of ['SO4', 'PO4', 'CrO4', 'MnO4', 'NH4']) for (const a of angles(POLYATOMIC_ION_SHAPES[id]!.dirs)) expect(a).toBeCloseTo(109.47, 0);
    for (const id of ['NO3', 'CO3']) for (const a of angles(POLYATOMIC_ION_SHAPES[id]!.dirs)) expect(a).toBeCloseTo(120, 3);
    for (const a of angles(POLYATOMIC_ION_SHAPES.H3O!.dirs)) expect(a).toBeGreaterThan(105);
    expect(polyatomicParts(POLYATOMIC_ION_SHAPES.SO4!, 20)).toHaveLength(5);
    expect(polyatomicParts(POLYATOMIC_ION_SHAPES.CrO4!, 20)).toHaveLength(5);
    expect(ionCharge('CrO4')).toBe(-2);
    expect(ionCharge('MnO4')).toBe(-1);
    expect(polyatomicParts(POLYATOMIC_ION_SHAPES.NO3!, 20)).toHaveLength(4);
    expect(polyatomicParts(POLYATOMIC_ION_SHAPES.OH!, 20)).toHaveLength(2);
  });

  it('alle Kugeln liegen im Außenradius, nach Tiefe sortiert', () => {
    for (const [id, shape] of Object.entries(POLYATOMIC_ION_SHAPES))
      for (const [angle, spin] of [
        [0, 0],
        [1.1, 0.7],
        [-2, 3],
      ] as const) {
        const parts = polyatomicParts(shape, 30, angle, spin);
        for (const p of parts) expect(Math.hypot(p.x, p.y) + p.r, id).toBeLessThanOrEqual(30 + 1e-9);
        for (let i = 1; i < parts.length; i++) expect(parts[i]!.z).toBeGreaterThanOrEqual(parts[i - 1]!.z);
      }
  });

  it('Größenordnung: Sulfat größer als Chlorid, Ammonium ähnlich wie K⁺', () => {
    expect(ionRadiusPm('SO4')).toBeGreaterThan(ionRadiusPm('Cl', -1));
    expect(ionRadiusPm('Cl', -1)).toBe(181);
    expect(Math.abs(polyatomicRadius(POLYATOMIC_ION_SHAPES.NH4!) - ionRadiusPm('K', 1))).toBeLessThan(15);
  });

  it('drawIon zeichnet einatomige und mehratomige Ionen mit Hülle ohne offene save()', () => {
    for (const [ion, charge] of [
      ['Na', 1],
      ['Cl', -1],
      ['Cu', 2],
      ['SO4', undefined],
      ['NH4', undefined],
    ] as const) {
      const m = mockCanvas();
      const r = drawIon(m.g, { ion, charge, x: 10, y: 10, scale: 0.1, colors: ATOM_COLORS_FALLBACK, theme: DARK, hydration: true, alpha: 0.8 });
      expect(r).toBeGreaterThan(0);
      expect(m.depth()).toBe(0);
      expect(m.alpha()).toBe(1);
    }
  });
});

describe('Wasser und Hydrathülle', () => {
  it('H–O–H-Winkel 104,5°, beide H gleich weit vom O', () => {
    const [a, b] = waterHydrogens(10, 0.7);
    const ang = Math.acos((a.x * b.x + a.y * b.y) / (Math.hypot(a.x, a.y) * Math.hypot(b.x, b.y)));
    expect((ang * 180) / Math.PI).toBeCloseTo(104.5, 6);
    expect(Math.hypot(a.x, a.y)).toBeCloseTo(Math.hypot(b.x, b.y), 9);
    expect(WATER_HALF_ANGLE * 2).toBeCloseTo((104.5 * Math.PI) / 180, 12);
  });

  it('Kation: O zeigt zum Ion, beide H weiter außen', () => {
    for (const m of hydrationShell(1, 12, 5)) {
      const dO = Math.hypot(m.x, m.y);
      expect(dO).toBeGreaterThan(12);
      for (const h of waterHydrogens(m.r, m.angle)) expect(Math.hypot(m.x + h.x, m.y + h.y)).toBeGreaterThan(dO);
    }
  });

  it('Anion: ein H zeigt genau zum Ion', () => {
    for (const m of hydrationShell(-1, 18, 5)) {
      const hs = waterHydrogens(m.r, m.angle).map((h) => ({ x: m.x + h.x, y: m.y + h.y }));
      const near = hs.reduce((p, q) => (Math.hypot(p.x, p.y) < Math.hypot(q.x, q.y) ? p : q));
      expect(Math.hypot(near.x, near.y)).toBeLessThan(Math.hypot(m.x, m.y));
      // H liegt auf der Verbindungslinie Ion–O
      const cross = (near.x * m.y - near.y * m.x) / (Math.hypot(near.x, near.y) * Math.hypot(m.x, m.y));
      expect(Math.abs(cross)).toBeLessThan(0.08);
    }
  });

  it('6 Wassermoleküle, bei großen Ionen 8; abwechselnd vorn und hinten', () => {
    expect(hydrationShell(1, 8, 5)).toHaveLength(6);
    expect(hydrationShell(-2, 20, 5)).toHaveLength(8);
    expect(hydrationShell(1, 8, 5, 0, 4)).toHaveLength(4);
    const s = hydrationShell(1, 8, 5);
    expect(s.filter((m) => m.front)).toHaveLength(3);
  });

  it('drawWaterMolecule gibt Zustand zurück', () => {
    const m = mockCanvas();
    drawWaterMolecule(m.g, { x: 0, y: 0, radius: 8, angle: 1, colors: ATOM_COLORS_FALLBACK, theme: LIGHT, alpha: 0.5 });
    expect(m.depth()).toBe(0);
    expect(m.alpha()).toBe(1);
    expect(m.arcs.length).toBeGreaterThanOrEqual(3);
  });
});

describe('Kristallkörper', () => {
  it('Würfel: 6 Flächen, schräg von oben sind genau 3 sichtbar', () => {
    const cube = cubePolyhedron();
    expect(cube.v).toHaveLength(24);
    expect(cube.f).toHaveLength(6);
    const { faces } = projectPolyhedron(cube, { cx: 0, cy: 0, s: 10, yaw: 0.62, pitch: 0.45 });
    expect(faces.filter((f) => f.front)).toHaveLength(3);
    for (const f of faces) expect(Math.hypot(...f.n)).toBeCloseTo(1, 9);
    // Deckfläche ist die hellste (Licht von oben)
    const top = faces.reduce((p, q) => (q.n[1] > p.n[1] ? q : p));
    expect(top.lam).toBe(Math.max(...faces.map((f) => f.lam)));
  });

  it('Perspektive: vordere Kanten erscheinen länger als hintere', () => {
    const cube = cubePolyhedron();
    const { rot, pts } = projectPolyhedron(cube, { cx: 0, cy: 0, s: 10, yaw: 0, pitch: 0 });
    const zFront = Math.max(...rot.map((p) => p[2]));
    const front = pts.filter((_, i) => rot[i]![2] === zFront);
    const back = pts.filter((_, i) => rot[i]![2] === -zFront);
    const span = (ps: [number, number][]) => Math.max(...ps.map((p) => p[0])) - Math.min(...ps.map((p) => p[0]));
    expect(span(front)).toBeGreaterThan(span(back));
  });

  it('Kandis: Sechseckssäule mit 8 Flächen', () => {
    const p = prismPolyhedron();
    expect(p.v).toHaveLength(12);
    expect(p.f).toHaveLength(8);
  });

  it('konvexe Hülle eines Quadrats mit Innenpunkt', () => {
    const h = convexHull([
      [0, 0],
      [1, 0],
      [1, 1],
      [0, 1],
      [0.5, 0.5],
    ]);
    expect(h).toHaveLength(4);
  });

  it('Farben: Salz, Zucker, Kandis verschieden; Salz leicht getönt', () => {
    expect(crystalColor('sugar', LIGHT)).toBe(CRYSTAL_COLORS.sugar);
    expect(crystalColor('kandis', DARK)).toBe(CRYSTAL_COLORS.kandis);
    expect(crystalColor('salt', LIGHT)).not.toBe(CRYSTAL_COLORS.salt);
    expect(new Set([crystalColor('salt', LIGHT), crystalColor('sugar', LIGHT), crystalColor('kandis', LIGHT)]).size).toBe(3);
  });

  it('drawCrystalSolid zeichnet alle Arten ohne offene save()', () => {
    for (const kind of ['salt', 'sugar', 'kandis', 'alum', 'cube'] as const)
      for (const t of [LIGHT, DARK]) {
        const m = mockCanvas();
        drawCrystalSolid(m.g, { kind, x: 50, y: 50, size: 40, theme: t });
        expect(m.depth()).toBe(0);
      }
  });
});

describe('Ladungsabzeichen-Abstand', () => {
  it('schiebt das Abzeichen bei kleinen Ionen nach außen, große bleiben bei 0,72·r', () => {
    expect(chargeBadgeOffset(12)).toBeCloseTo(12 * 0.95);
    expect(chargeBadgeOffset(30)).toBeCloseTo(30 * 0.72);
    expect(chargeBadgeOffset(18) / 18).toBeGreaterThan(0.72);
    expect(chargeBadgeOffset(18) / 18).toBeLessThan(0.95);
  });
  it('das Abzeichen (Radius ≥ 7 px) schneidet das zweibuchstabige Symbol nicht', () => {
    for (let r = 10; r <= 40; r += 1) {
      const br = Math.max(7, Math.min(r * 0.42, 14));
      const off = chargeBadgeOffset(r);
      // Symbolkasten (Schrift 0,8·r, zwei Buchstaben ≈ 1,0·Schrifthöhe breit)
      const hx = r * 0.8 * 0.55;
      const hy = r * 0.8 * 0.38;
      const d = Math.hypot(Math.max(0, off - hx), Math.max(0, off - hy));
      expect(d).toBeGreaterThanOrEqual(br * 0.95);
    }
  });
});

describe('parseSpecies', () => {
  it('erkennt Ionen, Atome, zweiatomige Teilchen und Wasser', async () => {
    const { parseSpecies } = await import('../src/sim-core/chem');
    expect(parseSpecies('Cu²⁺')).toEqual({ kind: 'ion', ion: 'Cu', charge: 2 });
    expect(parseSpecies('Cl⁻')).toEqual({ kind: 'ion', ion: 'Cl', charge: -1 });
    expect(parseSpecies('SO₄²⁻')).toEqual({ kind: 'ion', ion: 'SO4', charge: -2 });
    expect(parseSpecies('NH₄⁺')).toEqual({ kind: 'ion', ion: 'NH4', charge: 1 });
    expect(parseSpecies('OH⁻')).toEqual({ kind: 'ion', ion: 'OH', charge: -1 });
    expect(parseSpecies('Zn')).toEqual({ kind: 'atom', symbol: 'Zn' });
    expect(parseSpecies('H₂')).toEqual({ kind: 'diatomic', symbol: 'H' });
    expect(parseSpecies('H₂O')).toEqual({ kind: 'water' });
    expect(parseSpecies('NaOH')).toBeNull();
    expect(parseSpecies('SO₄⁻')).toBeNull();
  });
});
