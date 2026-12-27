/**
 * Rechenlogik für „Wasser und Wasserstoffbrücken“: Dichte von Wasser und Eis
 * (Dichteanomalie), Teilchenbilder von Eis und flüssigem Wasser, ein See als
 * Säule aus Schichten mit Wärmeaustausch und Umschichtung nach der Dichte,
 * Oberflächenspannung (Tragkraft, Tropfengröße), Lösen von Kochsalz mit
 * Hydrathülle und die Übungsaufgaben.
 */
import { joinThousands } from '../../../sim-core';

export type Loc = { de: string; en: string };
const L = (de: string, en: string): Loc => ({ de, en });

/* ------------------------------------------------------------------ */
/* Zufallszahlen                                                       */
/* ------------------------------------------------------------------ */

/** Einfacher, wiederholbarer Zufallsgenerator (mulberry32) */
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));

/* ------------------------------------------------------------------ */
/* Dichte                                                              */
/* ------------------------------------------------------------------ */

/**
 * Dichte von flüssigem Wasser in g/cm³ bei 1013 hPa nach der Gleichung von Kell (1975),
 * gültig von 0 bis 150 °C. Unter 0 °C (unterkühltes Wasser) nur grob.
 */
export function waterDensity(t: number): number {
  const kgm3 = (999.83952 + 16.945176 * t - 7.9870401e-3 * t ** 2 - 46.170461e-6 * t ** 3 + 105.56302e-9 * t ** 4 - 280.54253e-12 * t ** 5) / (1 + 16.87985e-3 * t);
  return kgm3 / 1000;
}

/** Dichte von Eis (Eis Ih) in g/cm³, lineare Näherung zwischen −30 und 0 °C */
export function iceDensity(t: number): number {
  return 0.9167 - 0.00019 * Math.min(0, t);
}

export type Phase = 'ice' | 'water' | 'steam';

/** Zustand von Wasser bei Normaldruck */
export function phaseAt(t: number): Phase {
  return t < 0 ? 'ice' : t < 100 ? 'water' : 'steam';
}

/** Dichte des Stoffs Wasser bei t (Eis unter 0 °C, flüssig von 0 bis 100 °C) */
export function densityAt(t: number): number {
  return t < 0 ? iceDensity(t) : waterDensity(Math.min(100, t));
}

/** Volumen in cm³ von m Gramm Wasser bzw. Eis bei t */
export const volumeOf = (m: number, t: number): number => m / densityAt(t);

/** Faktor, um den das Volumen beim Gefrieren bei 0 °C wächst (≈ 1,09) */
export const freezeExpansion = (): number => waterDensity(0) / iceDensity(0);

/** Temperatur der größten Dichte (Goldener Schnitt auf 0 … 10 °C) */
export function maxDensityTemp(): number {
  let a = 0;
  let b = 10;
  const r = (Math.sqrt(5) - 1) / 2;
  for (let k = 0; k < 60; k++) {
    const c = b - r * (b - a);
    const d = a + r * (b - a);
    if (waterDensity(c) > waterDensity(d)) b = d;
    else a = c;
  }
  return (a + b) / 2;
}

/** Punkte der Dichtekurve (flüssig) von t0 bis t1 */
export function densityCurve(t0: number, t1: number, n = 200): { t: number; rho: number }[] {
  const out: { t: number; rho: number }[] = [];
  for (let i = 0; i <= n; i++) {
    const t = t0 + ((t1 - t0) * i) / n;
    out.push({ t, rho: waterDensity(t) });
  }
  return out;
}

/**
 * Anteil intakter Wasserstoffbrücken (Modellgröße zur Veranschaulichung): im Eis alle,
 * im flüssigen Wasser bei 0 °C etwa 85 %, bei 100 °C etwa 70 %.
 */
export function hbFraction(t: number): number {
  if (t < 0) return 1;
  return clamp(0.85 - 0.0015 * Math.min(100, t), 0, 1);
}

/* ------------------------------------------------------------------ */
/* Teilchenbilder                                                      */
/* ------------------------------------------------------------------ */

/** Abstand O···O im Eis (Einheiten zu 100 pm) */
export const OO = 2.76;
/** Bindungslänge O–H (100 pm) */
export const OH = 0.96;
/** Bindungswinkel H–O–H in Grad */
export const HOH = 104.5;

/** Ein Wassermolekül in 2D: Ort des O-Atoms und Richtungen der beiden H (Winkel in rad) */
export interface Water {
  x: number;
  y: number;
  /** Richtung der beiden O–H-Bindungen; NaN für ein H, das aus der Ebene zeigt */
  h1: number;
  h2: number;
}

/** Wasserstoffbrücke: H von Molekül `d` (Index des H: 1 oder 2) zum O von Molekül `a` */
export interface HBond {
  d: number;
  h: 1 | 2;
  a: number;
}

export interface Picture {
  mols: Water[];
  bonds: HBond[];
  /** Ausschnitt in Einheiten */
  w: number;
  h: number;
}

/** Lage eines H-Atoms */
export function hPos(m: Water, k: 1 | 2): { x: number; y: number } | null {
  const a = k === 1 ? m.h1 : m.h2;
  if (Number.isNaN(a)) return null;
  return { x: m.x + OH * Math.cos(a), y: m.y + OH * Math.sin(a) };
}

/**
 * Eis als ebenes Sechseck-Gitter (Projektion von Eis Ih). Jedes O hat in der Ebene drei
 * Nachbarn, die vierte Brücke zeigt aus der Ebene. Auf jeder Kante sitzt genau ein H
 * (Eisregel): Moleküle der Sorte A geben ihre beiden H nach links unten und rechts unten,
 * Moleküle der Sorte B geben ein H nach unten, das zweite zeigt aus der Ebene.
 */
export function icePicture(cols: number, rows: number): Picture {
  const d = OO;
  const dx = (Math.sqrt(3) / 2) * d;
  const mols: Water[] = [];
  const index = new Map<string, number>();
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++) {
      const even = (i + j) % 2 === 0;
      index.set(`${i},${j}`, mols.length);
      mols.push({ x: i * dx, y: j * 1.5 * d + (even ? 0 : 0.5 * d), h1: NaN, h2: NaN });
    }
  const bonds: HBond[] = [];
  const at = (i: number, j: number) => index.get(`${i},${j}`);
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++) {
      const k = at(i, j)!;
      const m = mols[k]!;
      if ((i + j) % 2 === 0) {
        // A: beide H zu den Nachbarn links und rechts (die liegen tiefer)
        m.h1 = Math.atan2(0.5 * d, -dx);
        m.h2 = Math.atan2(0.5 * d, dx);
        const l = at(i - 1, j);
        const r = at(i + 1, j);
        if (l !== undefined) bonds.push({ d: k, h: 1, a: l });
        if (r !== undefined) bonds.push({ d: k, h: 2, a: r });
      } else {
        // B: ein H nach unten, das andere aus der Ebene
        m.h1 = Math.PI / 2;
        const b = at(i, j + 1);
        if (b !== undefined) bonds.push({ d: k, h: 1, a: b });
      }
    }
  const w = (cols - 1) * dx;
  const h = (rows - 1) * 1.5 * d + 0.5 * d;
  return { mols, bonds, w, h };
}

/** Ausschnitt fürs Teilchenbild (gleich groß für Eis und Wasser) */
export const PIC_COLS = 8;
export const PIC_ROWS = 5;

/**
 * Flüssiges Wasser im selben Ausschnitt wie das Eisbild: Das Gitter bricht teilweise auf,
 * die Moleküle rücken durcheinander, und zusätzliche Moleküle fallen in die Hohlräume der
 * Sechsecke. Die Zahl der zusätzlichen Moleküle folgt aus dem Dichteverhältnis.
 */
export function liquidPicture(t: number, seed = 7, wobble = 0): Picture {
  const ice = icePicture(PIC_COLS, PIC_ROWS);
  const W = ice.w;
  const H = ice.h;
  const extra = extraMolecules(t);
  const r = rng(seed);
  const pts = ice.mols.map((m) => ({ x: m.x, y: m.y }));
  // Hohlräume suchen: Punkt im Raster mit dem größten Abstand zu allen Molekülen
  for (let k = 0; k < extra; k++) {
    let best = { x: 0, y: 0, d: -1 };
    for (let gx = 0; gx <= 40; gx++)
      for (let gy = 0; gy <= 24; gy++) {
        const x = 0.06 * W + (0.88 * W * gx) / 40;
        const y = 0.06 * H + (0.88 * H * gy) / 24;
        let d = Infinity;
        for (const q of pts) d = Math.min(d, Math.hypot(q.x - x, q.y - y));
        if (d > best.d + 1e-9) best = { x, y, d };
      }
    pts.push({ x: best.x, y: best.y });
  }
  const mols: Water[] = pts.map((q) => {
    const ph = r() * Math.PI * 2;
    const jit = 0.4;
    const x = q.x + (r() - 0.5) * 2 * jit + wobble * 0.22 * Math.sin(ph);
    const y = q.y + (r() - 0.5) * 2 * jit + wobble * 0.22 * Math.cos(ph);
    const a = r() * Math.PI * 2;
    const half = (HOH * Math.PI) / 360;
    return { x: clamp(x, 0, W), y: clamp(y, 0, H), h1: a - half, h2: a + half };
  });
  const s = OO;
  // H-Atome zum nächsten Nachbarn drehen, solange der Anteil intakter Brücken es erlaubt
  const want = hbFraction(t);
  const bonds: HBond[] = [];
  mols.forEach((m, k) => {
    const near = mols
      .map((o, i) => ({ i, d: Math.hypot(o.x - m.x, o.y - m.y) }))
      .filter((q) => q.i !== k && q.d < 1.25 * s)
      .sort((a, b) => a.d - b.d);
    const n1 = near[0];
    if (!n1) return;
    const a1 = Math.atan2(mols[n1.i]!.y - m.y, mols[n1.i]!.x - m.x);
    const half = (HOH * Math.PI) / 180;
    // zweite Richtung: Nachbar, der am besten zum Bindungswinkel passt
    let best = a1 + half;
    let bestJ = -1;
    let err = Infinity;
    for (const q of near.slice(1)) {
      const a2 = Math.atan2(mols[q.i]!.y - m.y, mols[q.i]!.x - m.x);
      let diff = Math.abs(((a2 - a1 + 3 * Math.PI) % (2 * Math.PI)) - Math.PI);
      diff = Math.abs(Math.PI - diff - half);
      if (diff < err) {
        err = diff;
        best = a2;
        bestJ = q.i;
      }
    }
    m.h1 = a1;
    m.h2 = best;
    if (r() < want) bonds.push({ d: k, h: 1, a: n1.i });
    else m.h1 = a1 + (r() < 0.5 ? -0.9 : 0.9);
    if (bestJ >= 0 && err < 0.6 && r() < want) bonds.push({ d: k, h: 2, a: bestJ });
  });
  return { mols, bonds, w: W, h: H };
}

/** Zusätzliche Moleküle im flüssigen Bild gegenüber dem Eisbild (aus dem Dichteverhältnis) */
export function extraMolecules(t: number): number {
  const n = PIC_COLS * PIC_ROWS;
  return Math.max(0, Math.round(n * (densityAt(Math.max(0, t)) / iceDensity(0) - 1)));
}

/** Bild passend zur Temperatur (Eis unter 0 °C) */
export function pictureAt(t: number, wobble = 0): Picture {
  return t < 0 ? icePicture(PIC_COLS, PIC_ROWS) : liquidPicture(t, 7, wobble);
}

/** Wasserstoffbrücken je Molekül (Mittel, nur in der Ebene gezählt) */
export function bondsPerMolecule(p: Picture): number {
  return p.mols.length ? (2 * p.bonds.length) / p.mols.length : 0;
}

/* ------------------------------------------------------------------ */
/* See: Säule aus Schichten                                            */
/* ------------------------------------------------------------------ */

/** Zahl der Schichten und Tiefe des Sees */
export const LAKE_N = 40;
export const LAKE_DEPTH = 10;

export interface Lake {
  /** Temperaturen der Schichten von oben nach unten (°C) */
  t: number[];
  /** Eisdecke oben (m) */
  ice: number;
  /** Eis am Grund (nur bei „normalem“ Wasser, m) */
  iceBottom: number;
  /** vergangene Tage */
  days: number;
  /** „normales“ Wasser: dichter, je kälter; Eis dichter als Wasser */
  normal: boolean;
}

/** Dichte im See: echtes Wasser oder ein gedachter Stoff ohne Anomalie */
export function lakeDensity(t: number, normal: boolean): number {
  if (!normal) return waterDensity(Math.max(0, t));
  const r4 = waterDensity(4);
  return t >= 4 ? waterDensity(t) : r4 + 0.00008 * (4 - t);
}

/** See im Herbst: überall 10 °C, kein Eis */
export function lakeStart(normal: boolean, t0 = 10): Lake {
  return { t: Array.from({ length: LAKE_N }, () => t0), ice: 0, iceBottom: 0, days: 0, normal };
}

const K_AIR = 1.5; // Austausch mit der Luft (1/Tag)
const K_MIX = 0.12; // schwache Durchmischung zwischen den Schichten (1/Tag)
const K_ICE = 0.0025; // Eiszuwachs (m je Tag und Kelvin Frost)
const K_MELT = 0.02; // Schmelzen (m je Tag und Kelvin)
const LAYER = LAKE_DEPTH / LAKE_N;

/** Zahl der Schichten, die am Grund gefroren sind */
export const frozenBottomLayers = (l: Lake): number => Math.min(LAKE_N, Math.floor(l.iceBottom / LAYER + 1e-9));

/** Schichten, in denen noch flüssiges Wasser ist (Indexbereich) */
function liquidRange(l: Lake): [number, number] {
  const top = Math.min(LAKE_N, Math.floor(l.ice / LAYER + 1e-9));
  const bottom = LAKE_N - frozenBottomLayers(l);
  return [top, bottom];
}

/** Umschichten: schwereres Wasser über leichterem wird vermischt, bis alles stabil liegt */
export function convect(l: Lake): number {
  const [a, b] = liquidRange(l);
  const rho = (t: number) => lakeDensity(t, l.normal);
  let mixes = 0;
  for (let guard = 0; guard < LAKE_N * 4; guard++) {
    let i = -1;
    for (let k = a; k < b - 1; k++)
      if (rho(l.t[k]!) > rho(l.t[k + 1]!) + 1e-9) {
        i = k;
        break;
      }
    if (i < 0) break;
    // Bereich i … k so weit ausdehnen, bis die Mischung stabil über und unter ihren Nachbarn liegt
    let k = i + 1;
    const mean = () => {
      let sum = 0;
      for (let q = i; q <= k; q++) sum += l.t[q]!;
      return sum / (k - i + 1);
    };
    let m = mean();
    for (;;) {
      if (k + 1 < b && rho(m) > rho(l.t[k + 1]!) + 1e-9) k++;
      else if (i - 1 >= a && rho(l.t[i - 1]!) > rho(m) + 1e-9) i--;
      else break;
      m = mean();
    }
    for (let q = i; q <= k; q++) l.t[q] = m;
    mixes++;
  }
  return mixes;
}

/** Ein Schritt (dt in Tagen) bei Lufttemperatur air */
export function lakeStep(l: Lake, air: number, dt: number): void {
  const [a, b] = liquidRange(l);
  if (a >= b) {
    // ganz gefroren: Eis bleibt, Temperatur folgt der Luft (höchstens 0 °C)
    for (let i = 0; i < LAKE_N; i++) l.t[i] = Math.min(0, air);
    if (air > 0) {
      l.ice = Math.max(0, l.ice - K_MELT * air * dt);
      l.iceBottom = Math.max(0, l.iceBottom - K_MELT * air * dt);
    }
    l.days += dt;
    return;
  }
  // Oberfläche: mit Eisdecke bleibt das Wasser darunter bei 0 °C
  if (l.ice > 0) {
    l.t[a] = l.t[a]! + (0 - l.t[a]!) * Math.min(1, K_AIR * dt);
    if (air < 0) l.ice = Math.min(LAKE_DEPTH, l.ice + (K_ICE * -air * dt) / (1 + l.ice / 0.15));
    else l.ice = Math.max(0, l.ice - K_MELT * air * dt);
  } else {
    l.t[a] = l.t[a]! + (air - l.t[a]!) * Math.min(1, K_AIR * dt);
  }
  // Gefrieren: Oberfläche erreicht 0 °C bei Frost
  if (l.t[a]! <= 0 && air < 0) {
    l.t[a] = 0;
    if (!l.normal) {
      if (l.ice === 0) l.ice = 0.01;
    } else {
      // gedachtes Eis ist schwerer und sinkt zum Grund
      l.iceBottom = Math.min(LAKE_DEPTH - l.ice, l.iceBottom + K_ICE * 2 * -air * dt);
    }
  }
  // schwache Durchmischung
  const [a2, b2] = liquidRange(l);
  const t = l.t.slice();
  for (let i = a2; i < b2; i++) {
    const up = i > a2 ? t[i - 1]! : t[i]!;
    const down = i < b2 - 1 ? t[i + 1]! : t[i]!;
    l.t[i] = t[i]! + K_MIX * dt * (up + down - 2 * t[i]!);
  }
  for (let i = 0; i < a2; i++) l.t[i] = Math.min(0, air);
  for (let i = b2; i < LAKE_N; i++) l.t[i] = 0;
  convect(l);
  l.days += dt;
}

/** See nach `days` Tagen bei fester Lufttemperatur, ausgehend vom Herbst */
export function lakeAfter(air: number, normal: boolean, days = 120, dt = 0.25): Lake {
  const l = lakeStart(normal);
  const n = Math.round(days / dt);
  for (let k = 0; k < n; k++) lakeStep(l, air, dt);
  return l;
}

/** Temperatur am Grund (flüssig) oder null, wenn der Grund gefroren ist */
export function bottomTemp(l: Lake): number | null {
  const [a, b] = liquidRange(l);
  return a < b ? l.t[b - 1]! : null;
}

/** Ist der ganze See gefroren? */
export const frozenSolid = (l: Lake): boolean => {
  const [a, b] = liquidRange(l);
  return a >= b;
};

/** Ist die Schichtung stabil (oben nie dichter als unten)? */
export function stable(l: Lake): boolean {
  const [a, b] = liquidRange(l);
  for (let i = a; i < b - 1; i++) if (lakeDensity(l.t[i]!, l.normal) > lakeDensity(l.t[i + 1]!, l.normal) + 1e-6) return false;
  return true;
}

/* ------------------------------------------------------------------ */
/* Oberflächenspannung                                                 */
/* ------------------------------------------------------------------ */

export const LIQUID_IDS = ['wasser', 'glycerin', 'spuelmittel', 'ethanol', 'hexan'] as const;
export type LiquidId = (typeof LIQUID_IDS)[number];

export interface Liquid {
  id: LiquidId;
  name: Loc;
  /** Oberflächenspannung bei 20 °C in mN/m */
  gamma: number;
  /** Dichte in g/cm³ */
  rho: number;
  /** Wasserstoffbrücken zwischen den Molekülen */
  hbond: boolean;
  why: Loc;
}

export const LIQUIDS: Readonly<Record<LiquidId, Liquid>> = {
  wasser: {
    id: 'wasser',
    name: L('Wasser', 'water'),
    gamma: 72.8,
    rho: 0.998,
    hbond: true,
    why: L('Jedes Molekül bis zu vier Wasserstoffbrücken: sehr starker Zusammenhalt.', 'Each molecule up to four hydrogen bonds: very strong cohesion.'),
  },
  glycerin: {
    id: 'glycerin',
    name: L('Glycerin', 'glycerol'),
    gamma: 63.4,
    rho: 1.261,
    hbond: true,
    why: L('Drei O–H-Gruppen je Molekül: viele Wasserstoffbrücken.', 'Three O–H groups per molecule: many hydrogen bonds.'),
  },
  spuelmittel: {
    id: 'spuelmittel',
    name: L('Wasser mit Spülmittel', 'water with washing-up liquid'),
    gamma: 30,
    rho: 1.0,
    hbond: true,
    why: L('Tensid-Teilchen sitzen an der Oberfläche und stören die Wasserstoffbrücken dort.', 'Surfactant particles sit at the surface and disturb the hydrogen bonds there.'),
  },
  ethanol: {
    id: 'ethanol',
    name: L('Ethanol', 'ethanol'),
    gamma: 22.3,
    rho: 0.789,
    hbond: true,
    why: L('Nur eine O–H-Gruppe, dazu ein unpolarer Rest: schwächerer Zusammenhalt.', 'Only one O–H group plus a non-polar part: weaker cohesion.'),
  },
  hexan: {
    id: 'hexan',
    name: L('Hexan', 'hexane'),
    gamma: 18.4,
    rho: 0.655,
    hbond: false,
    why: L('Nur Van-der-Waals-Kräfte: schwacher Zusammenhalt.', 'Only van der Waals forces: weak cohesion.'),
  },
};

export const OBJECT_IDS = ['klammer', 'nadel', 'laeufer'] as const;
export type ObjectId = (typeof OBJECT_IDS)[number];

export interface FloatObject {
  id: ObjectId;
  name: Loc;
  /** Masse in g */
  m: number;
  /** Länge der Kontaktlinie mit der Oberfläche in m */
  len: number;
  /** Dichte des Materials (g/cm³) */
  rho: number;
}

export const OBJECTS: Readonly<Record<ObjectId, FloatObject>> = {
  klammer: { id: 'klammer', name: L('Büroklammer aus Stahl', 'steel paper clip'), m: 0.5, len: 0.1, rho: 7.9 },
  nadel: { id: 'nadel', name: L('Nähnadel', 'sewing needle'), m: 0.12, len: 0.035, rho: 7.9 },
  laeufer: { id: 'laeufer', name: L('Wasserläufer', 'pond skater'), m: 0.01, len: 0.04, rho: 1.1 },
};

/** Erdbeschleunigung (m/s²) */
export const G = 9.81;

/** Gewichtskraft in mN */
export const weightOf = (o: FloatObject): number => (o.m / 1000) * G * 1000;

/** größte Kraft, die die Oberfläche tragen kann, in mN (Modell: F = γ · Kontaktlänge) */
export const supportOf = (o: FloatObject, l: Liquid): number => l.gamma * o.len;

/** Schwimmt der Gegenstand auf der Oberfläche? */
export const floats = (o: FloatObject, l: Liquid): boolean => o.rho < l.rho || supportOf(o, l) >= weightOf(o);

/** Masse eines Tropfens in g nach Tate (Spitze mit Radius r in mm, Korrektur 0,6) */
export function dropMass(l: Liquid, r = 1.5): number {
  return ((2 * Math.PI * (r / 1000) * (l.gamma / 1000) * 0.6) / G) * 1000;
}

/** Tropfen je Milliliter */
export const dropsPerMl = (l: Liquid, r = 1.5): number => l.rho / dropMass(l, r);

/** Tropfenradius in mm (als Kugel gedacht) */
export function dropRadius(l: Liquid, r = 1.5): number {
  const v = dropMass(l, r) / l.rho; // cm³
  return Math.cbrt((3 * v) / (4 * Math.PI)) * 10;
}

/* ------------------------------------------------------------------ */
/* Lösen von Kochsalz                                                  */
/* ------------------------------------------------------------------ */

export const SOLVENT_IDS = ['wasser', 'ethanol', 'hexan'] as const;
export type SolventId = (typeof SOLVENT_IDS)[number];

export interface Solvent {
  id: SolventId;
  name: Loc;
  /** Ionenpaare je Sekunde, die sich lösen */
  rate: number;
  /** höchstens so viele Ionenpaare lösen sich (Sättigung im Bild) */
  max: number;
  polar: boolean;
  /** Löslichkeit von NaCl bei 20 °C in g/L */
  solubility: number;
  why: Loc;
}

export const SOLVENTS: Readonly<Record<SolventId, Solvent>> = {
  wasser: {
    id: 'wasser',
    name: L('Wasser', 'water'),
    rate: 0.9,
    max: 99,
    polar: true,
    solubility: 359,
    why: L('Stark polare Moleküle umhüllen die Ionen und lösen sie aus dem Gitter.', 'Strongly polar molecules surround the ions and pull them out of the lattice.'),
  },
  ethanol: {
    id: 'ethanol',
    name: L('Ethanol', 'ethanol'),
    rate: 0.12,
    max: 1,
    polar: true,
    solubility: 0.65,
    why: L(
      'Weniger polar, großer unpolarer Rest: Die Hülle hält die Ionen kaum, es löst sich sehr wenig.',
      'Less polar, large non-polar part: the shell hardly holds the ions, very little dissolves.',
    ),
  },
  hexan: {
    id: 'hexan',
    name: L('Hexan', 'hexane'),
    rate: 0,
    max: 0,
    polar: false,
    solubility: 0,
    why: L('Unpolare Moleküle ziehen Ionen nicht an: Das Salz löst sich nicht.', 'Non-polar molecules do not attract ions: the salt does not dissolve.'),
  },
};

export type IonKind = 'na' | 'cl';

export interface Ion {
  kind: IonKind;
  /** Platz im Gitter */
  hx: number;
  hy: number;
  x: number;
  y: number;
  free: boolean;
  /** Richtung der Zufallsbewegung */
  dir: number;
}

export interface SolventMol {
  x: number;
  y: number;
  /** Winkel des Moleküls (Richtung O → Mitte zwischen den H bzw. Kette) */
  a: number;
  /** gebunden an Ion (Index) oder −1 */
  ion: number;
  /** Platz in der Hülle */
  slot: number;
  dir: number;
}

export interface SolveState {
  ions: Ion[];
  mols: SolventMol[];
  /** angesammelte Zeit bis zum nächsten Ionenpaar */
  acc: number;
  /** gelöste Ionenpaare */
  pairs: number;
  /** Eindampfen läuft: Lösemittel verschwindet (0 … 1 verbleibender Anteil) */
  evap: number;
  evaporating: boolean;
  rnd: () => number;
  t: number;
}

/** Größe des Bildausschnitts (Einheiten) und des Salzkristalls */
export const BOX = { w: 30, h: 20 };
export const LATTICE = 4;
export const ION_GAP = 2.8;
export const SHELL = 4;
export const SHELL_R = 2.4;

/** Nachbarn eines Gitterplatzes, die noch im Gitter sitzen */
export function latticeNeighbours(s: SolveState, i: number): number {
  const a = s.ions[i]!;
  let n = 0;
  for (const b of s.ions) if (!b.free && b !== a && Math.abs(b.hx - a.hx) + Math.abs(b.hy - a.hy) < ION_GAP * 1.01) n++;
  return n;
}

export function solveStart(solvent: SolventId, seed = 5, count = 70): SolveState {
  const ions: Ion[] = [];
  const x0 = BOX.w / 2 - ((LATTICE - 1) * ION_GAP) / 2;
  const y0 = BOX.h - 1.8 - (LATTICE - 1) * ION_GAP;
  for (let j = 0; j < LATTICE; j++)
    for (let i = 0; i < LATTICE; i++) {
      const hx = x0 + i * ION_GAP;
      const hy = y0 + j * ION_GAP;
      ions.push({ kind: (i + j) % 2 ? 'cl' : 'na', hx, hy, x: hx, y: hy, free: false, dir: 0 });
    }
  const r = rng(seed);
  const n = solvent === 'wasser' ? count : solvent === 'ethanol' ? Math.round(count * 0.55) : Math.round(count * 0.35);
  const mols: SolventMol[] = [];
  let tries = 0;
  while (mols.length < n && tries < 5000) {
    tries++;
    const x = 1 + r() * (BOX.w - 2);
    const y = 1 + r() * (BOX.h - 2);
    const minD = solvent === 'wasser' ? 2.1 : solvent === 'ethanol' ? 2.9 : 3.6;
    if (ions.some((q) => Math.hypot(q.hx - x, q.hy - y) < 2.2)) continue;
    if (mols.some((m) => Math.hypot(m.x - x, m.y - y) < minD)) continue;
    mols.push({ x, y, a: r() * Math.PI * 2, ion: -1, slot: 0, dir: r() * Math.PI * 2 });
  }
  return { ions, mols, acc: 0, pairs: 0, evap: 1, evaporating: false, rnd: r, t: 0 };
}

/** Index des nächsten Ions einer Sorte, das sich löst (wenigste Nachbarn im Gitter, dann oben) */
export function nextIon(s: SolveState, kind: IonKind): number {
  let best = -1;
  let key = Infinity;
  s.ions.forEach((q, i) => {
    if (q.free || q.kind !== kind) return;
    const k = latticeNeighbours(s, i) * 100 + q.hy - q.hx * 0.01;
    if (k < key) {
      key = k;
      best = i;
    }
  });
  return best;
}

/** Ein Ion freigeben und die nächsten freien Lösemittel-Moleküle als Hülle binden */
function release(s: SolveState, i: number, solvent: SolventId): void {
  const q = s.ions[i]!;
  q.free = true;
  // zuerst vom Kristall weg nach oben
  q.dir = -Math.PI / 2 + (s.rnd() - 0.5) * 2.6;
  if (solvent === 'hexan') return;
  const free = s.mols
    .map((m, k) => ({ k, d: m.ion < 0 ? Math.hypot(m.x - q.x, m.y - q.y) : Infinity }))
    .filter((e) => Number.isFinite(e.d))
    .sort((a, b) => a.d - b.d)
    .slice(0, SHELL);
  free.forEach((e, slot) => {
    s.mols[e.k]!.ion = i;
    s.mols[e.k]!.slot = slot;
  });
}

/** Zahl der freien (gelösten) Ionen */
export const dissolvedIons = (s: SolveState): number => s.ions.filter((q) => q.free).length;

/** Sollposition und -winkel eines Moleküls in der Hülle */
export function shellTarget(s: SolveState, m: SolventMol): { x: number; y: number; a: number } {
  const q = s.ions[m.ion]!;
  const ang = (m.slot / SHELL) * Math.PI * 2 + s.t * 0.3 + m.ion;
  const x = q.x + SHELL_R * Math.cos(ang);
  const y = q.y + SHELL_R * Math.sin(ang);
  // Na⁺: O (δ−) zum Ion, die H zeigen weg; Cl⁻: ein H (δ+) zum Ion
  const toIon = ang + Math.PI;
  const a = q.kind === 'na' ? ang : toIon - (HOH * Math.PI) / 360;
  return { x, y, a };
}

/** Ein Rechenschritt (dt in s) */
export function solveStep(s: SolveState, solvent: SolventId, dt: number): void {
  s.t += dt;
  const sol = SOLVENTS[solvent];
  if (s.evaporating) {
    s.evap = Math.max(0, s.evap - dt * 0.12);
    // Ionen kehren ins Gitter zurück, sobald wenig Lösemittel übrig ist
    if (s.evap < 0.6) {
      for (const q of s.ions) {
        if (!q.free) continue;
        q.x += (q.hx - q.x) * Math.min(1, dt * 1.5);
        q.y += (q.hy - q.y) * Math.min(1, dt * 1.5);
        if (Math.hypot(q.hx - q.x, q.hy - q.y) < 0.05) {
          q.x = q.hx;
          q.y = q.hy;
          q.free = false;
        }
      }
      for (const m of s.mols) m.ion = -1;
      s.pairs = Math.floor(dissolvedIons(s) / 2);
    }
  } else if (s.pairs < sol.max && sol.rate > 0) {
    s.acc += dt * sol.rate;
    while (s.acc >= 1 && s.pairs < sol.max) {
      s.acc -= 1;
      const na = nextIon(s, 'na');
      const cl = nextIon(s, 'cl');
      if (na < 0 || cl < 0) break;
      release(s, na, solvent);
      release(s, cl, solvent);
      s.pairs++;
    }
  }
  // freie Ionen wandern, bleiben im Bild und weg vom Kristall
  for (const q of s.ions) {
    if (!q.free || s.evaporating) continue;
    q.dir += (s.rnd() - 0.5) * dt * 3;
    q.x += Math.cos(q.dir) * dt * 2.8;
    q.y += Math.sin(q.dir) * dt * 2.8;
    if (q.x < 3 || q.x > BOX.w - 3) q.dir = Math.PI - q.dir;
    if (q.y < 3 || q.y > BOX.h - 3) q.dir = -q.dir;
    q.x = clamp(q.x, 3, BOX.w - 3);
    q.y = clamp(q.y, 3, BOX.h - 3);
    // gelöste Ionen verteilen sich: gegenseitig abstoßen
    for (const o of s.ions) {
      if (!o.free || o === q) continue;
      const d = Math.hypot(q.x - o.x, q.y - o.y);
      if (d < 5.5 && d > 1e-6) {
        q.x += ((q.x - o.x) / d) * (5.5 - d) * Math.min(1, dt * 2);
        q.y += ((q.y - o.y) / d) * (5.5 - d) * Math.min(1, dt * 2);
      }
    }
    // vom Restkristall fernhalten
    for (const o of s.ions) {
      if (o.free) continue;
      const d = Math.hypot(q.x - o.hx, q.y - o.hy);
      if (d < 3.2 && d > 1e-6) {
        q.x += ((q.x - o.hx) / d) * (3.2 - d) * 0.5;
        q.y += ((q.y - o.hy) / d) * (3.2 - d) * 0.5;
      }
    }
  }
  // Lösemittel-Moleküle
  for (const m of s.mols) {
    if (m.ion >= 0) {
      const tg = shellTarget(s, m);
      const f = Math.min(1, dt * 3);
      m.x += (tg.x - m.x) * f;
      m.y += (tg.y - m.y) * f;
      let da = tg.a - m.a;
      da = Math.atan2(Math.sin(da), Math.cos(da));
      m.a += da * f;
    } else {
      m.dir += (s.rnd() - 0.5) * dt * 4;
      m.x += Math.cos(m.dir) * dt * 1.2;
      m.y += Math.sin(m.dir) * dt * 1.2;
      m.a += (s.rnd() - 0.5) * dt * 3;
      if (m.x < 1 || m.x > BOX.w - 1) m.dir = Math.PI - m.dir;
      if (m.y < 1 || m.y > BOX.h - 1) m.dir = -m.dir;
      m.x = clamp(m.x, 1, BOX.w - 1);
      m.y = clamp(m.y, 1, BOX.h - 1);
      // Abstand zu anderen Molekülen halten
      const gap = solvent === 'wasser' ? 2.0 : solvent === 'ethanol' ? 2.7 : 3.4;
      for (const o of s.mols) {
        if (o === m) continue;
        const d = Math.hypot(m.x - o.x, m.y - o.y);
        if (d < gap && d > 1e-6) {
          const f = Math.min(1, dt * 3) * 0.5;
          m.x += ((m.x - o.x) / d) * (gap - d) * f;
          m.y += ((m.y - o.y) / d) * (gap - d) * f;
        }
      }
      // nicht in den Kristall und nicht in fremde Hydrathüllen hinein
      for (const o of s.ions) {
        const ox = o.free ? o.x : o.hx;
        const oy = o.free ? o.y : o.hy;
        const lim = o.free && solvent !== 'hexan' ? SHELL_R + 1.3 : 2.1;
        const d = Math.hypot(m.x - ox, m.y - oy);
        if (d < lim && d > 1e-6) {
          const f = o.free ? Math.min(1, dt * 4) : 1;
          m.x += ((m.x - ox) / d) * (lim - d) * f;
          m.y += ((m.y - oy) / d) * (lim - d) * f;
        }
      }
    }
  }
}

/** Zustand nach `seconds` Sekunden (für geteilte Links und Bildtests ohne Abspielen) */
export function solveAfter(solvent: SolventId, seconds: number, dt = 0.05): SolveState {
  const s = solveStart(solvent);
  const n = Math.round(seconds / dt);
  for (let k = 0; k < n; k++) solveStep(s, solvent, dt);
  return s;
}

/* ------------------------------------------------------------------ */
/* Aufgaben                                                            */
/* ------------------------------------------------------------------ */

export const TASK_KINDS = ['icebonds', 'maxdens', 'icefloats', 'lakebottom', 'naorient', 'predictbottle', 'volice', 'massat', 'gamma', 'predictsoap', 'ethanolsalt', 'lake2'] as const;
export type TaskKind = (typeof TASK_KINDS)[number];

export interface WaterTask {
  kind: TaskKind;
  level: 1 | 2;
  text: Loc;
  choices?: Loc[];
  answer: number;
  /** erlaubte Abweichung (absolut) */
  tol: number;
  solution: Loc;
  predict?: boolean;
  /** Ansicht, die nach dem Lösen als Bild gezeigt wird */
  show?: 'ice' | 'lake' | 'clip' | 'salt';
}

const pickOf = <T>(r: () => number, list: readonly T[]): T => list[Math.floor(r() * list.length)]!;

const fmtDe = (v: number, d: number) => v.toFixed(d).replace('.', ',').replace('-', '−');
const fmtEn = (v: number, d: number) => v.toFixed(d).replace('-', '−');

export function makeTask(n: number): WaterTask {
  const idx = Math.max(1, Math.round(n)) - 1;
  const kind = TASK_KINDS[idx % TASK_KINDS.length]!;
  const r = rng(n * 7919 + 3);
  const level: 1 | 2 = TASK_KINDS.indexOf(kind) < 6 ? 1 : 2;
  switch (kind) {
    case 'icebonds':
      return {
        kind,
        level,
        text: L('An wie vielen Wasserstoffbrücken ist ein Wassermolekül im Eis beteiligt?', 'How many hydrogen bonds does a water molecule take part in in ice?'),
        answer: 4,
        tol: 0,
        solution: L(
          'Vier: Es gibt seine zwei H-Atome an Nachbarn ab und nimmt mit seinen zwei freien Elektronenpaaren zwei H-Atome von Nachbarn auf.',
          'Four: it donates its two H atoms to neighbours and accepts two H atoms from neighbours with its two lone pairs.',
        ),
        show: 'ice',
      };
    case 'maxdens':
      return {
        kind,
        level,
        text: L('Bei welcher Temperatur (in °C, ganze Zahl) hat flüssiges Wasser die größte Dichte?', 'At which temperature (in °C, whole number) does liquid water have its greatest density?'),
        answer: 4,
        tol: 0,
        solution: L(
          'Bei 4 °C (genauer 3,98 °C). Darunter bilden sich vermehrt offene, eisähnliche Bereiche, das Wasser dehnt sich wieder aus.',
          'At 4 °C (more precisely 3.98 °C). Below that, more open, ice-like regions form, and the water expands again.',
        ),
        show: 'ice',
      };
    case 'icefloats':
      return {
        kind,
        level,
        text: L('Ein Eiswürfel kommt in ein Glas Wasser. Was passiert?', 'An ice cube is put into a glass of water. What happens?'),
        choices: [L('Er schwimmt.', 'It floats.'), L('Er sinkt auf den Boden.', 'It sinks to the bottom.'), L('Er schwebt in der Mitte.', 'It hovers in the middle.')],
        answer: 1,
        tol: 0,
        solution: L(
          'Er schwimmt: Eis hat mit 0,917 g/cm³ eine kleinere Dichte als Wasser (1,000 g/cm³). Etwa 9/10 des Würfels liegen unter der Wasseroberfläche.',
          'It floats: ice has a lower density (0.917 g/cm³) than water (1.000 g/cm³). About 9/10 of the cube is below the water surface.',
        ),
        show: 'ice',
      };
    case 'lakebottom':
      return {
        kind,
        level,
        text: L(
          'Ein tiefer See ist im Winter zugefroren. Welche Temperatur (°C) hat das Wasser am Grund ungefähr?',
          'A deep lake is frozen over in winter. What is the approximate temperature (°C) of the water at the bottom?',
        ),
        answer: 4,
        tol: 0.5,
        solution: L(
          'Etwa 4 °C: Wasser mit 4 °C ist am dichtesten und sinkt nach unten. Kälteres Wasser bleibt oben und gefriert dort.',
          'About 4 °C: water at 4 °C is densest and sinks to the bottom. Colder water stays at the top and freezes there.',
        ),
        show: 'lake',
      };
    case 'naorient':
      return {
        kind,
        level,
        text: L('Welches Ende eines Wassermoleküls zeigt in der Hydrathülle zu einem Na⁺-Ion?', 'Which end of a water molecule points towards an Na⁺ ion in the hydration shell?'),
        choices: [L('das O-Atom (δ−)', 'the O atom (δ−)'), L('ein H-Atom (δ+)', 'an H atom (δ+)'), L('beliebig', 'any')],
        answer: 1,
        tol: 0,
        solution: L(
          'Das O-Atom mit der negativen Teilladung zeigt zum positiven Na⁺-Ion. Beim Cl⁻-Ion ist es umgekehrt: Ein H-Atom (δ+) zeigt zum Ion.',
          'The O atom with the negative partial charge points to the positive Na⁺ ion. For the Cl⁻ ion it is the other way round: an H atom (δ+) points to the ion.',
        ),
        show: 'salt',
      };
    case 'predictbottle':
      return {
        kind,
        level,
        predict: true,
        text: L(
          'Vermute zuerst: Eine randvoll mit Wasser gefüllte, fest verschlossene Glasflasche kommt über Nacht ins Gefrierfach. Was passiert?',
          'Predict first: a glass bottle filled to the brim with water and tightly closed is put into the freezer overnight. What happens?',
        ),
        choices: [
          L('Sie platzt.', 'It bursts.'),
          L('Nichts, das Eis passt genau hinein.', 'Nothing, the ice fits exactly.'),
          L('Das Eis schrumpft, oben entsteht Luft.', 'The ice shrinks, air forms at the top.'),
        ],
        answer: 1,
        tol: 0,
        solution: L(
          'Sie platzt: Beim Gefrieren nimmt das Volumen um etwa 9 % zu. Das Eisgitter mit seinen Wasserstoffbrücken ist offener als flüssiges Wasser.',
          'It bursts: when freezing, the volume increases by about 9 %. The ice lattice with its hydrogen bonds is more open than liquid water.',
        ),
        show: 'ice',
      };
    case 'volice': {
      const v = pickOf(r, [1, 2, 5, 10] as const);
      const ans = Math.round(v * freezeExpansion() * 100) / 100;
      return {
        kind,
        level,
        text: L(
          `${v} L Wasser bei 0 °C gefrieren zu Eis von 0 °C. Welches Volumen (in L, zwei Nachkommastellen) hat das Eis? Dichte Wasser 0,9998 g/cm³, Eis 0,9167 g/cm³.`,
          `${v} L of water at 0 °C freeze to ice at 0 °C. What is the volume (in L, two decimals) of the ice? Density of water 0.9998 g/cm³, ice 0.9167 g/cm³.`,
        ),
        answer: ans,
        tol: 0.011 * v,
        solution: L(
          `Masse m = ${v} L · 0,9998 kg/L = ${fmtDe(v * 0.9998, 3)} kg. Volumen Eis V = m / 0,9167 kg/L ≈ ${fmtDe(ans, 2)} L (etwa 9 % mehr).`,
          `Mass m = ${v} L · 0.9998 kg/L = ${fmtEn(v * 0.9998, 3)} kg. Volume of ice V = m / 0.9167 kg/L ≈ ${fmtEn(ans, 2)} L (about 9 % more).`,
        ),
        show: 'ice',
      };
    }
    case 'massat': {
      const t = pickOf(r, [20, 50, 80] as const);
      const rho = waterDensity(t);
      const ans = Math.round(rho * 2000);
      return {
        kind,
        level,
        text: L(
          `Welche Masse (in g, ganze Zahl) haben 2 L Wasser bei ${t} °C? Die Dichte ist ${fmtDe(rho, 4)} g/cm³.`,
          `What is the mass (in g, whole number) of 2 L of water at ${t} °C? The density is ${fmtEn(rho, 4)} g/cm³.`,
        ),
        answer: ans,
        tol: 1,
        solution: L(
          `m = ρ · V = ${fmtDe(rho, 4)} g/cm³ · 2000 cm³ ≈ ${ans} g. Warmes Wasser hat eine kleinere Dichte: 2 L wiegen weniger als 2 kg.`,
          `m = ρ · V = ${fmtEn(rho, 4)} g/cm³ · 2000 cm³ ≈ ${ans} g. Warm water has a lower density: 2 L weigh less than 2 kg.`,
        ),
      };
    }
    case 'gamma':
      return {
        kind,
        level,
        text: L('Welche Flüssigkeit hat bei 20 °C die größte Oberflächenspannung?', 'Which liquid has the greatest surface tension at 20 °C?'),
        choices: [L('Hexan', 'hexane'), L('Ethanol', 'ethanol'), L('Wasser', 'water'), L('Glycerin', 'glycerol')],
        answer: 3,
        tol: 0,
        solution: L(
          'Wasser (72,8 mN/m) vor Glycerin (63,4), Ethanol (22,3) und Hexan (18,4). Jedes Wassermolekül ist über bis zu vier Wasserstoffbrücken mit seinen Nachbarn verbunden.',
          'Water (72.8 mN/m) ahead of glycerol (63.4), ethanol (22.3) and hexane (18.4). Each water molecule is connected to its neighbours by up to four hydrogen bonds.',
        ),
        show: 'clip',
      };
    case 'predictsoap':
      return {
        kind,
        level,
        predict: true,
        text: L(
          'Vermute zuerst: Eine Büroklammer liegt auf Wasser. Neben ihr wird ein Tropfen Spülmittel ins Wasser gegeben. Was passiert?',
          'Predict first: a paper clip lies on water. A drop of washing-up liquid is added next to it. What happens?',
        ),
        choices: [L('Sie bleibt liegen.', 'It stays on top.'), L('Sie sinkt.', 'It sinks.'), L('Sie hebt sich höher aus dem Wasser.', 'It rises higher out of the water.')],
        answer: 2,
        tol: 0,
        solution: L(
          'Sie sinkt: Das Spülmittel senkt die Oberflächenspannung auf etwa 30 mN/m. Die Oberfläche trägt dann nur noch rund 3 mN, die Klammer wiegt etwa 4,9 mN.',
          'It sinks: the washing-up liquid lowers the surface tension to about 30 mN/m. The surface then carries only about 3 mN, the clip weighs about 4.9 mN.',
        ),
        show: 'clip',
      };
    case 'ethanolsalt':
      return {
        kind,
        level,
        text: L('Warum löst sich Kochsalz kaum in Ethanol, aber gut in Wasser?', 'Why does table salt hardly dissolve in ethanol but well in water?'),
        choices: [
          L('Ethanol ist weniger polar und hat einen großen unpolaren Rest; es umhüllt Ionen schlecht.', 'Ethanol is less polar and has a large non-polar part; it surrounds ions poorly.'),
          L('Ethanol ist schwerer als Wasser.', 'Ethanol is heavier than water.'),
          L('Ethanol reagiert mit Kochsalz.', 'Ethanol reacts with table salt.'),
        ],
        answer: 1,
        tol: 0,
        solution: L(
          'Ionen werden gelöst, wenn Dipolmoleküle sie umhüllen und die Anziehung im Gitter überwinden. Wasser ist klein und stark polar, Ethanol weniger polar mit einem großen unpolaren Rest. Löslichkeit: 359 g/L in Wasser, 0,65 g/L in Ethanol.',
          'Ions dissolve when polar molecules surround them and overcome the attraction in the lattice. Water is small and strongly polar, ethanol less polar with a large non-polar part. Solubility: 359 g/L in water, 0.65 g/L in ethanol.',
        ),
        show: 'salt',
      };
    case 'lake2':
      return {
        kind,
        level,
        text: L(
          'Über einem tiefen See ist die Luft seit Wochen 2 °C kalt, es gibt noch kein Eis. Wie liegen die Temperaturen im See?',
          'For weeks, the air above a deep lake has been 2 °C, there is no ice yet. How are the temperatures in the lake arranged?',
        ),
        choices: [
          L('oben etwa 2 °C, am Grund 4 °C', 'about 2 °C at the top, 4 °C at the bottom'),
          L('oben 4 °C, am Grund 2 °C', '4 °C at the top, 2 °C at the bottom'),
          L('überall 2 °C', '2 °C everywhere'),
        ],
        answer: 1,
        tol: 0,
        solution: L(
          'Oben kälter, unten 4 °C: Unter 4 °C wird Wasser beim Abkühlen wieder leichter. Das kalte Wasser bleibt oben, das schwerste (4 °C) liegt am Grund.',
          'Colder at the top, 4 °C at the bottom: below 4 °C, water becomes lighter again as it cools. The cold water stays on top, the heaviest (4 °C) lies at the bottom.',
        ),
        show: 'lake',
      };
  }
}

/** Antwort lesen: Komma oder Punkt, typografisches Minus */
export function parseAnswer(input: string): number | null {
  const s = input.trim().replace(/\s/g, '').replace(',', '.').replace('−', '-');
  if (!/^-?\d+(\.\d+)?$/.test(s)) return null;
  return Number(s);
}

export function checkTask(task: WaterTask, input: string): boolean | null {
  input = joinThousands(input, task.answer);
  const v = parseAnswer(input);
  if (v === null) return null;
  return Math.abs(v - task.answer) <= task.tol + 1e-9;
}
