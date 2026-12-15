/**
 * Ionen und Wassermoleküle im Teilchenstil „Glossy 3D“:
 * - `drawIon`: einatomige Ionen (Na⁺, Cl⁻, Cu²⁺ …) und mehratomige Ionen
 *   (SO₄²⁻, NO₃⁻, CO₃²⁻, PO₄³⁻, CrO₄²⁻, MnO₄⁻, NH₄⁺, OH⁻, H₃O⁺) als Kugelgruppe, mit
 *   Ladungsabzeichen und auf Wunsch mit Hydrathülle,
 * - `drawWaterMolecule`: H₂O als Kalotte (Bindungswinkel 104,5°).
 *
 * Größen sind Modellgrößen: einatomige Ionen mit dem Ionenradius (Shannon,
 * KZ 6) aus den Elementdaten; mehratomige Ionen aus den Kovalenzradien
 * (Kugeln 1,5-fach, Abstand = Summe der Kovalenzradien), also kein Messwert.
 */
import { elementBySymbol } from '../elements';
import { atomColor, ionColor, type AtomColors } from './colors';
import { chargeBadgeOffset, drawAtom, drawChargeBadge, drawSmallCharge, drawSphere, paintSphere, drawSphereLabel, drawSphereShadow, particleRadius, SMALL_ION_RADIUS, type ChemTheme } from './atoms';
import { blitSprite, cachedSprite, quantizeRadius, spriteScale } from './sprite-cache';

type V3 = [number, number, number];

function rotY(p: V3, a: number): V3 {
  const c = Math.cos(a);
  const s = Math.sin(a);
  return [p[0] * c + p[2] * s, p[1], -p[0] * s + p[2] * c];
}
function rotX(p: V3, a: number): V3 {
  const c = Math.cos(a);
  const s = Math.sin(a);
  return [p[0], p[1] * c - p[2] * s, p[1] * s + p[2] * c];
}
function rotZ(p: V3, a: number): V3 {
  const c = Math.cos(a);
  const s = Math.sin(a);
  return [p[0] * c - p[1] * s, p[0] * s + p[1] * c, p[2]];
}
function unit(p: V3): V3 {
  const n = Math.hypot(...p) || 1;
  return [p[0] / n, p[1] / n, p[2] / n];
}

/** Tetraeder-Richtungen (y nach oben), leicht gedreht, damit alle vier Liganden sichtbar sind. */
const TETRA: V3[] = (
  [
    [0, 1, 0],
    [0.943, -0.333, 0],
    [-0.471, -0.333, 0.816],
    [-0.471, -0.333, -0.816],
  ] as V3[]
).map((p) => rotX(rotY(p, 0.45), 0.35));

/** Trigonal-planar, schräg von vorn gesehen. */
const TRIGONAL: V3[] = [0, 1, 2].map((i) => {
  const a = Math.PI / 2 + (i * Math.PI * 2) / 3;
  return rotX([Math.cos(a), Math.sin(a), 0], 0.5);
});

/** Trigonal-pyramidal (H₃O⁺): Winkel H–O–H ≈ 113°, freies Elektronenpaar nach oben. */
const PYRAMID: V3[] = [0, 1, 2].map((i) => {
  const a = -Math.PI / 2 + (i * Math.PI * 2) / 3 + 0.4;
  return rotX(unit([Math.cos(a) * 0.93, -0.36, Math.sin(a) * 0.93]), 0.3);
});

export interface PolyatomicIonShape {
  /** Zentralatom */
  center: string;
  /** Ligandatom */
  ligand: string;
  /** Richtungen der Liganden (Einheitsvektoren, y nach oben, z zum Betrachter) */
  dirs: readonly V3[];
  charge: number;
  /** Formel mit Tiefstellung, z. B. „SO₄“ */
  label: string;
}

/** Mehratomige Ionen mit Gestalt (VSEPR); Schlüssel wie in `POLYATOMIC_IONS` („SO4“ …) plus „H3O“. */
export const POLYATOMIC_ION_SHAPES: Readonly<Record<string, PolyatomicIonShape>> = {
  SO4: { center: 'S', ligand: 'O', dirs: TETRA, charge: -2, label: 'SO₄' },
  PO4: { center: 'P', ligand: 'O', dirs: TETRA, charge: -3, label: 'PO₄' },
  MnO4: { center: 'Mn', ligand: 'O', dirs: TETRA, charge: -1, label: 'MnO₄' },
  CrO4: { center: 'Cr', ligand: 'O', dirs: TETRA, charge: -2, label: 'CrO₄' },
  NH4: { center: 'N', ligand: 'H', dirs: TETRA, charge: 1, label: 'NH₄' },
  NO3: { center: 'N', ligand: 'O', dirs: TRIGONAL, charge: -1, label: 'NO₃' },
  CO3: { center: 'C', ligand: 'O', dirs: TRIGONAL, charge: -2, label: 'CO₃' },
  H3O: { center: 'O', ligand: 'H', dirs: PYRAMID, charge: 1, label: 'H₃O' },
  OH: { center: 'O', ligand: 'H', dirs: [rotX(unit([1, 0.15, 0]), 0.2)], charge: -1, label: 'OH' },
};

/** Vergrößerung der Kovalenzradien für die Kugeln mehratomiger Ionen (Kalotten-ähnlich). */
const BALL = 1.5;

export interface IonPart {
  symbol: string;
  /** Lage relativ zur Mitte in px (y nach unten) und Tiefe (z zum Betrachter) */
  x: number;
  y: number;
  z: number;
  r: number;
}

/** Kovalenzradius in pm (Ersatz 70 pm). */
function cov(symbol: string): number {
  return elementBySymbol(symbol)?.radius ?? 70;
}

/** Außenradius eines mehratomigen Ions in pm (Modellgröße, siehe Kopfkommentar). */
export function polyatomicRadius(shape: PolyatomicIonShape): number {
  const rc = cov(shape.center);
  const rl = cov(shape.ligand);
  return Math.max(rc * BALL, rc + rl + rl * BALL);
}

/**
 * Kugeln eines mehratomigen Ions für den Außenradius `r` (px), nach Tiefe
 * sortiert (hinten zuerst). `angle` dreht in der Bildebene, `spin` um die
 * senkrechte Achse (Taumeln).
 */
export function polyatomicParts(shape: PolyatomicIonShape, r: number, angle = 0, spin = 0): IonPart[] {
  const k = r / polyatomicRadius(shape);
  const rc = cov(shape.center);
  const rl = cov(shape.ligand);
  const d = (rc + rl) * k;
  const parts: IonPart[] = [{ symbol: shape.center, x: 0, y: 0, z: 0, r: rc * BALL * k }];
  for (const dir of shape.dirs) {
    const p = rotZ(rotY(dir, spin), angle);
    parts.push({ symbol: shape.ligand, x: p[0] * d, y: -p[1] * d, z: p[2] * d, r: rl * BALL * k });
  }
  return parts.sort((a, b) => a.z - b.z);
}

/* ------------------------------------------------------------------ */
/* Wasser                                                              */
/* ------------------------------------------------------------------ */

/** Halber H–O–H-Winkel (104,5°). */
export const WATER_HALF_ANGLE = (104.5 / 2) * (Math.PI / 180);
/** Abstand O–H und Radius H relativ zum Radius des O (Kalottenmodell, gerundet). */
const WATER_OH = 0.8;
const WATER_H = 0.62;

/** Lage der beiden H-Atome relativ zum O (Radius `rw`), Winkelhalbierende in Richtung `angle`. */
export function waterHydrogens(rw: number, angle: number): [{ x: number; y: number }, { x: number; y: number }] {
  const d = rw * WATER_OH;
  return [-1, 1].map((s) => ({ x: Math.cos(angle + s * WATER_HALF_ANGLE) * d, y: Math.sin(angle + s * WATER_HALF_ANGLE) * d })) as [{ x: number; y: number }, { x: number; y: number }];
}

export interface WaterOptions {
  /** Lage des O-Atoms */
  x: number;
  y: number;
  /** Radius des O-Atoms in px */
  radius: number;
  /** Richtung der Winkelhalbierenden zu den H-Atomen (rad, 0 = nach rechts, Standard: nach unten) */
  angle?: number;
  colors: AtomColors;
  theme: ChemTheme;
  alpha?: number;
  /** Schatten (Standard: nein, Wasser liegt meist dicht) */
  shadow?: boolean;
}

/** Winkelraster für vorgerenderte Wassermoleküle (2,5°). */
const WATER_STEPS = 144;

function paintWater(g: CanvasRenderingContext2D, rw: number, angle: number, colors: AtomColors, theme: ChemTheme, shadow: boolean): void {
  const hs = waterHydrogens(rw, angle);
  const o = atomColor(colors, 'O');
  const h = atomColor(colors, 'H');
  const rh = rw * WATER_H;
  if (shadow) drawSphereShadow(g, 0, 0, rw * 1.1, theme.dark, 0.8);
  paintSphere(g, 0, 0, rw, o, theme.dark);
  for (const p of hs) paintSphere(g, p.x, p.y, rh, h, theme.dark);
}

/** Wassermolekül H₂O: O bei (x, y), H-Atome im Winkel 104,5° (vorgerendert je Größe und 2,5°-Schritt). */
export function drawWaterMolecule(g: CanvasRenderingContext2D, o: WaterOptions): void {
  const rw = o.radius;
  if (!(rw > 0)) return;
  const angle = o.angle ?? Math.PI / 2;
  const shadow = o.shadow === true;
  const scale = spriteScale(g);
  if (scale !== null) {
    const rq = quantizeRadius(rw);
    const step = ((Math.round((angle / (Math.PI * 2)) * WATER_STEPS) % WATER_STEPS) + WATER_STEPS) % WATER_STEPS;
    const aq = (step / WATER_STEPS) * Math.PI * 2;
    const t = o.theme;
    const s = cachedSprite(`h2o|${rq}|${step}|${o.colors.o}|${o.colors.h}|${t.dark ? 1 : 0}|${shadow ? 1 : 0}`, Math.ceil(rq * 1.9 + 2), scale, (h) => paintWater(h, rq, aq, o.colors, t, shadow));
    if (s) {
      const a = g.globalAlpha;
      if (o.alpha !== undefined) g.globalAlpha = a * o.alpha;
      blitSprite(g, s, o.x, o.y, rw / rq);
      g.globalAlpha = a;
      return;
    }
  }
  g.save();
  if (o.alpha !== undefined) g.globalAlpha *= o.alpha;
  g.translate(o.x, o.y);
  paintWater(g, rw, angle, o.colors, o.theme, shadow);
  g.restore();
}

/* ------------------------------------------------------------------ */
/* Hydrathülle                                                          */
/* ------------------------------------------------------------------ */

export interface ShellMolecule {
  /** Lage des O relativ zur Ionenmitte (px) */
  x: number;
  y: number;
  /** Richtung der H-Winkelhalbierenden (rad) */
  angle: number;
  /** vorn (nach dem Ion zeichnen) oder hinten (davor, etwas kleiner und blasser) */
  front: boolean;
  /** Radius des O in px */
  r: number;
}

/**
 * Lage der Wassermoleküle einer Hydrathülle um ein Ion mit Radius `r`:
 * Kation – das O (δ−) zeigt zum Ion, die H nach außen; Anion – ein H (δ+)
 * zeigt zum Ion. Abwechselnd vorn und hinten; `count` Standard 6 (8 bei großen Ionen).
 */
export function hydrationShell(charge: number, r: number, rw: number, angle = 0, count?: number): ShellMolecule[] {
  const n = count ?? (r > rw * 2.6 ? 8 : 6);
  const out: ShellMolecule[] = [];
  const d = rw * WATER_OH;
  const rh = rw * WATER_H;
  for (let i = 0; i < n; i++) {
    const phi = (i / n) * Math.PI * 2 + 0.3 + angle;
    const front = i % 2 === 0;
    const k = front ? 1 : 0.9;
    const ux = Math.cos(phi);
    const uy = Math.sin(phi);
    const rr = front ? rw : rw * 0.92;
    if (charge > 0) {
      const dist = (r + rw * 0.95) * k;
      out.push({ x: ux * dist, y: uy * dist, angle: phi, front, r: rr });
    } else {
      // Abstand so, dass das zum Ion zeigende H gerade anliegt
      const dist = (r + rh * 0.8 + d * 0.95) * k;
      // Winkelhalbierende um den halben H–O–H-Winkel gedreht: H₁ zeigt genau zum Ion
      out.push({ x: ux * dist, y: uy * dist, angle: phi + Math.PI + WATER_HALF_ANGLE, front, r: rr });
    }
  }
  return out;
}

export interface HydrationOptions {
  /** Radius des O der Wassermoleküle in px (Standard: wie 56 pm im Maßstab des Ions, 3…16 px) */
  waterRadius?: number;
  /** Drehung der Hülle (rad) */
  angle?: number;
  /** Deckkraft der Hülle 0…1 (z. B. beim Ablösen aus dem Kristall) */
  alpha?: number;
  /** Anzahl Wassermoleküle */
  count?: number;
}

/* ------------------------------------------------------------------ */
/* Ion                                                                  */
/* ------------------------------------------------------------------ */

export interface IonOptions {
  /**
   * Elementsymbol eines einatomigen Ions („Na“, „Cl“, „Cu“) oder Formel eines
   * mehratomigen Ions ohne Ladung („SO4“, „NO3“, „CO3“, „PO4“, „NH4“, „OH“, „H3O“).
   */
  ion: string;
  /** Ladung (einatomig Pflicht, mehratomig Standard aus der Tabelle) */
  charge?: number;
  x: number;
  y: number;
  /** Außenradius in px; sonst aus `scale` */
  radius?: number;
  /** Pixel je Pikometer (Standard 0,1) */
  scale?: number;
  colors: AtomColors;
  theme: ChemTheme;
  /** Beschriftung (Standard: einatomig ab 9 px Radius ja, mehratomig nein) */
  label?: boolean;
  /** Schatten (Standard ja) */
  shadow?: boolean;
  alpha?: number;
  /** Drehung eines mehratomigen Ions in der Bildebene (rad) */
  angle?: number;
  /** Drehung eines mehratomigen Ions um die senkrechte Achse (rad) */
  spin?: number;
  /** Hydrathülle (Wassermoleküle mit passender Ausrichtung) */
  hydration?: boolean | HydrationOptions;
}

/** Ladung eines Ions: angegeben, sonst aus der Tabelle der mehratomigen Ionen, sonst 0. */
export function ionCharge(ion: string, charge?: number): number {
  return charge ?? POLYATOMIC_ION_SHAPES[ion]?.charge ?? 0;
}

/** Außenradius eines Ions in pm (einatomig: Shannon-Ionenradius; mehratomig: Modellgröße). */
export function ionRadiusPm(ion: string, charge?: number): number {
  const shape = POLYATOMIC_ION_SHAPES[ion];
  if (shape) return polyatomicRadius(shape);
  const q = ionCharge(ion, charge);
  return particleRadius(ion, q) ?? particleRadius(ion) ?? 100;
}

/**
 * Ion als Kugel (einatomig) bzw. Kugelgruppe (mehratomig) mit Ladung, auf
 * Wunsch mit Hydrathülle; gibt den Außenradius des Ions in px zurück.
 */
export function drawIon(g: CanvasRenderingContext2D, o: IonOptions): number {
  const shape = POLYATOMIC_ION_SHAPES[o.ion];
  const charge = ionCharge(o.ion, o.charge);
  const pm = ionRadiusPm(o.ion, charge);
  const scale = o.scale ?? 0.1;
  const r = o.radius ?? pm * scale;
  if (!(r > 0)) return 0;
  const t = o.theme;
  const pxPerPm = r / pm;
  const hyd = o.hydration ? (o.hydration === true ? {} : o.hydration) : null;
  const shell = hyd ? hydrationShell(charge, r, hyd.waterRadius ?? Math.max(3, Math.min(16, 56 * pxPerPm)), hyd.angle ?? 0, hyd.count) : [];
  const shellAlpha = (o.alpha ?? 1) * (hyd?.alpha ?? 1);
  const drawShell = (front: boolean) => {
    if (shellAlpha <= 0.01) return;
    for (const m of shell) {
      if (m.front !== front) continue;
      drawWaterMolecule(g, { x: o.x + m.x, y: o.y + m.y, radius: m.r, angle: m.angle, colors: o.colors, theme: t, alpha: shellAlpha * (front ? 1 : 0.88) });
    }
  };
  drawShell(false);
  if (o.shadow !== false) drawSphereShadow(g, o.x, o.y, r, t.dark, o.alpha);
  let fill: string;
  if (shape) {
    for (const p of polyatomicParts(shape, r, o.angle ?? 0, o.spin ?? 0)) drawSphere(g, o.x + p.x, o.y + p.y, p.r, atomColor(o.colors, p.symbol), { dark: t.dark, alpha: o.alpha });
    fill = atomColor(o.colors, shape.center);
  } else {
    fill = ionColor(o.colors, o.ion, charge);
    drawSphere(g, o.x, o.y, r, fill, { dark: t.dark, alpha: o.alpha });
  }
  const small = charge !== 0 && r < SMALL_ION_RADIUS && o.label !== true;
  if (!small && (o.label ?? (!shape && r >= 9))) drawSphereLabel(g, shape ? shape.label : o.ion, o.x, o.y, shape ? r * 0.55 : r, fill, t, o.alpha);
  if (charge !== 0) {
    const a = g.globalAlpha;
    if (o.alpha !== undefined) g.globalAlpha = a * o.alpha;
    if (small) drawSmallCharge(g, o.x, o.y, r, charge, t);
    else {
      const off = shape ? r * 0.72 : chargeBadgeOffset(r);
      drawChargeBadge(g, o.x + off, o.y - off, charge, Math.max(7, Math.min(r * 0.36, 12)), t);
    }
    g.globalAlpha = a;
  }
  drawShell(true);
  return r;
}

/* ------------------------------------------------------------------ */
/* Teilchen aus Beschriftungen („Cu²⁺“, „SO₄²⁻“, „H₂O“, „Cl₂“, „Zn“)   */
/* ------------------------------------------------------------------ */

export type SpeciesKind =
  | { kind: 'ion'; ion: string; charge: number }
  | { kind: 'atom'; symbol: string }
  | { kind: 'diatomic'; symbol: string }
  | { kind: 'water' };

const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
const SUB = '₀₁₂₃₄₅₆₇₈₉';

/**
 * Liest eine Teilchenbeschriftung mit hoch-/tiefgestellten Ziffern:
 * „Cu²⁺“, „Cl⁻“, „SO₄²⁻“, „NH₄⁺“ (Ion), „Zn“ (Atom), „Cl₂“ / „H₂“ (zweiatomig),
 * „H₂O“ (Wasser). Alles andere (Salzformeln, Gittersymbole): `null`.
 */
export function parseSpecies(label: string): SpeciesKind | null {
  let body = label.trim();
  let charge = 0;
  const m = /^(.*?)([⁰¹²³⁴⁵⁶⁷⁸⁹]*)([⁺⁻])$/.exec(body);
  if (m) {
    const n = m[2] ? Number.parseInt([...m[2]].map((c) => SUP.indexOf(c)).join(''), 10) : 1;
    charge = m[3] === '⁺' ? n : -n;
    body = m[1]!;
  }
  body = [...body].map((c) => (SUB.includes(c) ? String(SUB.indexOf(c)) : c)).join('');
  if (charge === 0) {
    if (body === 'H2O') return { kind: 'water' };
    const d = /^([A-Z][a-z]?)2$/.exec(body);
    if (d) return { kind: 'diatomic', symbol: d[1]! };
    return /^[A-Z][a-z]?$/.test(body) ? { kind: 'atom', symbol: body } : null;
  }
  if (POLYATOMIC_ION_SHAPES[body] && POLYATOMIC_ION_SHAPES[body]!.charge === charge) return { kind: 'ion', ion: body, charge };
  return /^[A-Z][a-z]?$/.test(body) ? { kind: 'ion', ion: body, charge } : null;
}

export interface SpeciesOptions {
  /** Beschriftung wie „Cu²⁺“, „SO₄²⁻“, „H₂O“, „Cl₂“, „Zn“ */
  label: string;
  x: number;
  y: number;
  /** Radius einer Kugel (bei Wasser das O-Atom, bei zweiatomigen Teilchen je Atom) in px */
  radius: number;
  colors: AtomColors;
  theme: ChemTheme;
  alpha?: number;
  shadow?: boolean;
  /** Beschriftung auf Ionen und Atomen (Standard: ab 9 px) */
  showLabel?: boolean;
  /** Drehung zweiatomiger Teilchen und Wasser (rad) */
  angle?: number;
}

/**
 * Zeichnet ein Teilchen nach seiner Beschriftung im Stil „Glossy 3D“ (Ion, Atom, zweiatomiges
 * Molekül, Wasser). Gibt `false` zurück, wenn die Beschriftung nicht erkannt wird (dann selbst zeichnen).
 */
export function drawSpecies(g: CanvasRenderingContext2D, o: SpeciesOptions): boolean {
  const sp = parseSpecies(o.label);
  if (!sp) return false;
  const lab = o.showLabel ?? o.radius >= 9;
  if (sp.kind === 'ion') drawIon(g, { ion: sp.ion, charge: sp.charge, x: o.x, y: o.y, radius: o.radius, colors: o.colors, theme: o.theme, alpha: o.alpha, shadow: o.shadow, label: lab });
  else if (sp.kind === 'water') drawWaterMolecule(g, { x: o.x, y: o.y, radius: o.radius, angle: o.angle, colors: o.colors, theme: o.theme, alpha: o.alpha, shadow: o.shadow });
  else if (sp.kind === 'atom') drawAtom(g, { symbol: sp.symbol, x: o.x, y: o.y, radius: o.radius, scale: 1, colors: o.colors, theme: o.theme, alpha: o.alpha, shadow: o.shadow, label: lab });
  else {
    const a = o.angle ?? 0;
    const dx = Math.cos(a) * o.radius * 0.8;
    const dy = Math.sin(a) * o.radius * 0.8;
    for (const s of [-1, 1]) drawAtom(g, { symbol: sp.symbol, x: o.x + s * dx, y: o.y + s * dy, radius: o.radius, scale: 1, colors: o.colors, theme: o.theme, alpha: o.alpha, shadow: o.shadow, label: false });
  }
  return true;
}
