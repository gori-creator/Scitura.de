/**
 * Stilvarianten für Teilchen, Ionen und Kristalle – ENTWURF, nur für die
 * Vorschauseite /dev/teilchen/stile/ (Dev-Server). Keine Simulation benutzt
 * diese Datei; sie dient dem Vergleich, bevor eine Variante in den Kern
 * (`src/sim-core/chem/draw/`) übernommen wird.
 *
 * Varianten:
 * - `ist`    – Kern-Bausteine (`drawSphere`, `drawAtom`, `drawChargeBadge`) bzw. Nachbau
 *              der früheren Würfel aus den Simulationen; seit Stil A im Kern ist
 *              (`drawIon`, `drawWaterMolecule`, `drawCrystalSolid`), zeigen die Kugeln hier schon A,
 * - `glossy` – A: Kugeln mit weichem Licht, Glanzpunkt, Randlicht, Schlagschatten, Ladungsabzeichen,
 * - `flat`   – B: klare Flächen, zwei Töne, feine Kontur, Ladungsring in Akzentfarbe,
 * - `illu`   – C: halbtransparente Kalotten, Tiefenstaffelung (weiche Ränder hinten),
 *              Ladung als Leuchthof, Kristalle durchscheinend mit Facetten und Kantenlicht.
 *
 * Farben nur aus dem Theme (`series`, `bg`, `text` …), den Atomfarben und
 * Stofffarben wie in den Simulationen (`SUBSTANCE`); Weiß/Schwarz nur zum
 * Aufhellen und Abdunkeln (wie `drawSphere`). Alles Teure (Verläufe) wird als
 * Bild je Art/Größe/Theme vorgerendert und danach nur kopiert.
 */
import {
  offscreenCanvas,
  roundRect,
  seededRandom,
  withAlpha,
} from "../sim-core";
import {
  atomColor,
  drawAtom,
  drawChargeBadge,
  drawSphere,
  ionChargeLabel,
  labelColorOn,
  mixColor,
  type AtomColors,
  type ChemTheme,
} from "../sim-core/chem";

export type StyleId = "ist" | "glossy" | "flat" | "illu";
export const STYLE_IDS: readonly StyleId[] = ["ist", "glossy", "flat", "illu"];
export const STYLE_NAMES: Record<StyleId, string> = {
  ist: "Ist-Stand",
  glossy: "A · Glossy 3D",
  flat: "B · Flat modern",
  illu: "C · Wiss. Illustration",
};

export interface Look {
  t: ChemTheme;
  c: AtomColors;
  dpr: number;
}

/** Stofffarben wie in den Simulationen (z. B. ionenbindung/model.ts `SUBSTANCE_COLORS.salt`). */
export const SUBSTANCE = {
  salt: "#e8edf2",
  sugar: "#f3efe6",
  kandis: "#c8873a",
} as const;

export type IonKey = "na" | "cl" | "cu" | "so4";
export type ParticleKey = IonKey | "w";
interface IonDef {
  symbol: string;
  charge: number;
  /** Ionenradius in pm (Shannon, KZ 6; SO₄²⁻ thermochemisch, gerundet) */
  pm: number;
  label: string;
}
export const IONS: Record<IonKey, IonDef> = {
  na: { symbol: "Na", charge: 1, pm: 102, label: "Na" },
  cl: { symbol: "Cl", charge: -1, pm: 181, label: "Cl" },
  cu: { symbol: "Cu", charge: 2, pm: 73, label: "Cu" },
  so4: { symbol: "S", charge: -2, pm: 230, label: "SO₄" },
};
export const ION_KEYS: readonly IonKey[] = ["na", "cl", "cu", "so4"];

const SUP: Record<string, string> = { "+": "⁺", "−": "⁻", "2": "²", "3": "³" };
/** „Na⁺“, „SO₄²⁻“ */
export function ionText(key: IonKey): string {
  const d = IONS[key];
  return (
    d.label + [...ionChargeLabel(d.charge)].map((ch) => SUP[ch] ?? ch).join("")
  );
}

/** Kationen blau, Anionen rot (Reihenfarben 1 und 2, wie `drawChargeBadge`). */
export function chargeColor(charge: number, t: ChemTheme): string {
  return charge > 0 ? t.series[0]! : t.series[1]!;
}

/** Füllfarbe eines Ions. Cu²⁺ (aq) als Vorschlag blau-türkis statt Metallgrau. */
export function ionFill(key: IonKey, look: Look, style: StyleId): string {
  if (key === "cu" && style !== "ist")
    return mixColor(look.t.series[5]!, look.t.series[0]!, 0.3);
  return atomColor(look.c, IONS[key].symbol);
}

const TAU = Math.PI * 2;
function disc(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
): void {
  g.beginPath();
  g.arc(x, y, Math.max(0.1, r), 0, TAU);
}

/* ------------------------------------------------------------------ */
/* Kugeln                                                              */
/* ------------------------------------------------------------------ */

/** A: weiches Licht, Glanzpunkt, Randlicht. */
function sphereGlossy(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  color: string,
  dark: boolean,
): void {
  const hi = mixColor(color, "#ffffff", dark ? 0.62 : 0.75);
  const lo = mixColor(color, "#000000", dark ? 0.6 : 0.55);
  const grad = g.createRadialGradient(
    x - r * 0.32,
    y - r * 0.38,
    r * 0.04,
    x - r * 0.08,
    y - r * 0.1,
    r * 1.12,
  );
  grad.addColorStop(0, hi);
  grad.addColorStop(0.38, color);
  grad.addColorStop(0.82, lo);
  grad.addColorStop(1, mixColor(lo, "#000000", 0.35));
  g.fillStyle = grad;
  disc(g, x, y, r);
  g.fill();
  if (r < 3) return;
  g.save();
  disc(g, x, y, r);
  g.clip();
  // Randlicht unten rechts (Licht aus der Umgebung)
  const rim = g.createLinearGradient(
    x - r * 0.4,
    y - r * 0.4,
    x + r * 0.7,
    y + r * 0.8,
  );
  rim.addColorStop(0, "rgba(255,255,255,0)");
  rim.addColorStop(0.7, "rgba(255,255,255,0)");
  rim.addColorStop(
    1,
    withAlpha(mixColor(color, "#ffffff", 0.7), dark ? 0.75 : 0.85),
  );
  g.strokeStyle = rim;
  g.lineWidth = Math.max(1.2, r * 0.26);
  disc(g, x, y, r);
  g.stroke();
  // breiter weicher Glanz
  const soft = g.createRadialGradient(
    x - r * 0.35,
    y - r * 0.45,
    0,
    x - r * 0.35,
    y - r * 0.45,
    r * 0.75,
  );
  soft.addColorStop(0, `rgba(255,255,255,${dark ? 0.35 : 0.5})`);
  soft.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = soft;
  disc(g, x, y, r);
  g.fill();
  g.restore();
  // scharfer Glanzpunkt (Fensterreflex)
  g.save();
  g.translate(x - r * 0.36, y - r * 0.44);
  g.rotate(-0.7);
  g.scale(1, 0.62);
  const spec = g.createRadialGradient(0, 0, 0, 0, 0, r * 0.3);
  spec.addColorStop(0, "rgba(255,255,255,0.95)");
  spec.addColorStop(0.45, "rgba(255,255,255,0.7)");
  spec.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = spec;
  disc(g, 0, 0, r * 0.3);
  g.fill();
  g.restore();
  g.strokeStyle = withAlpha(
    mixColor(color, "#000000", 0.6),
    dark ? 0.55 : 0.35,
  );
  g.lineWidth = Math.max(0.6, Math.min(1.1, r * 0.05));
  disc(g, x, y, r - g.lineWidth / 2);
  g.stroke();
}

/** B: zwei Flächentöne, Glanzpunkt, Kontur. */
function sphereFlat(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  color: string,
  t: ChemTheme,
): void {
  const shade = mixColor(color, "#000000", t.dark ? 0.3 : 0.2);
  const light = mixColor(color, "#ffffff", t.dark ? 0.08 : 0.12);
  g.fillStyle = shade;
  disc(g, x, y, r);
  g.fill();
  g.save();
  disc(g, x, y, r);
  g.clip();
  g.fillStyle = light;
  disc(g, x - r * 0.2, y - r * 0.22, r * 0.9);
  g.fill();
  g.restore();
  if (r >= 4) {
    g.fillStyle = withAlpha("#ffffff", t.dark ? 0.75 : 0.9);
    g.beginPath();
    g.ellipse(x - r * 0.42, y - r * 0.42, r * 0.17, r * 0.11, -0.75, 0, TAU);
    g.fill();
  }
  g.strokeStyle = t.dark
    ? mixColor(color, t.bg, 0.55)
    : mixColor(color, "#000000", 0.5);
  g.lineWidth = Math.max(1, Math.min(1.8, r * 0.08));
  disc(g, x, y, r - g.lineWidth / 2);
  g.stroke();
}

/**
 * C: halbtransparente Kalotte (Rand dichter als die Mitte), Kantenlicht oben
 * links, Rückstreulicht unten. `depth` 0 (vorn, scharf) … 1 (hinten, weich, blasser).
 */
function sphereIllu(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  color0: string,
  t: ChemTheme,
  depth: number,
): void {
  const color = mixColor(color0, t.bg, 0.5 * depth);
  const core = mixColor(color, "#ffffff", t.dark ? 0.3 : 0.45);
  const edge = mixColor(color, "#000000", t.dark ? 0.35 : 0.3);
  const soft = depth * 0.35;
  const R = r * (1 + soft);
  const grad = g.createRadialGradient(
    x - r * 0.22,
    y - r * 0.28,
    r * 0.05,
    x,
    y,
    R,
  );
  const k = r / R;
  grad.addColorStop(0, withAlpha(core, 0.62));
  grad.addColorStop(0.62 * k, withAlpha(color, 0.78));
  grad.addColorStop(0.92 * k, withAlpha(edge, 0.97));
  grad.addColorStop(k, withAlpha(edge, soft > 0 ? 0.75 : 0.97));
  grad.addColorStop(1, withAlpha(edge, 0));
  g.fillStyle = grad;
  disc(g, x, y, R);
  g.fill();
  if (r < 3) return;
  const a = 1 - depth * 0.6;
  // Rückstreulicht unten rechts in der Stofffarbe
  g.strokeStyle = withAlpha(mixColor(color, "#ffffff", 0.55), 0.55 * a);
  g.lineWidth = Math.max(0.8, r * 0.07);
  g.beginPath();
  g.arc(x, y, r * 0.86, 0.15 * Math.PI, 0.7 * Math.PI);
  g.stroke();
  // Kantenlicht oben links
  g.strokeStyle = withAlpha("#ffffff", 0.7 * a);
  g.lineWidth = Math.max(0.8, r * 0.055);
  g.beginPath();
  g.arc(x, y, r * 0.93, 1.08 * Math.PI, 1.42 * Math.PI);
  g.stroke();
  // Fensterreflex (kleines, scharfes Rechteck)
  g.save();
  g.translate(x - r * 0.38, y - r * 0.4);
  g.rotate(-0.75);
  g.fillStyle = withAlpha("#ffffff", 0.85 * a);
  g.beginPath();
  g.ellipse(0, 0, r * 0.2, r * 0.085, 0, 0, TAU);
  g.fill();
  g.restore();
}

/** Kugel im gewählten Stil. */
export function paintSphere(
  style: StyleId,
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  color: string,
  look: Look,
  depth = 0,
): void {
  if (style === "ist") drawSphere(g, x, y, r, color, { dark: look.t.dark });
  else if (style === "glossy") sphereGlossy(g, x, y, r, color, look.t.dark);
  else if (style === "flat") sphereFlat(g, x, y, r, color, look.t);
  else sphereIllu(g, x, y, r, color, look.t, depth);
}

/** Weicher Schlagschatten (A) bzw. flacher Versatzschatten (B). */
function dropShadow(
  style: StyleId,
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  t: ChemTheme,
): void {
  if (style === "glossy") {
    const cx = x + r * 0.14;
    const cy = y + r * 0.2;
    const grad = g.createRadialGradient(cx, cy, r * 0.5, cx, cy, r * 1.25);
    grad.addColorStop(0, t.dark ? "rgba(0,0,0,0.45)" : "rgba(15,25,45,0.22)");
    grad.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = grad;
    disc(g, cx, cy, r * 1.25);
    g.fill();
  } else if (style === "flat") {
    g.fillStyle = t.dark ? "rgba(0,0,0,0.35)" : withAlpha(t.text, 0.12);
    disc(g, x + r * 0.12, y + r * 0.16, r);
    g.fill();
  }
}

/* ------------------------------------------------------------------ */
/* Ionen                                                               */
/* ------------------------------------------------------------------ */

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

/** Tetraeder-Richtungen für SO₄²⁻, leicht gedreht, damit alle vier O sichtbar sind. */
const SO4_DIRS: V3[] = (
  [
    [0, 1, 0],
    [0.943, -0.333, 0],
    [-0.471, -0.333, 0.816],
    [-0.471, -0.333, -0.816],
  ] as V3[]
).map((p) => rotX(rotY(p, 0.45), 0.35));

function paintSulfate(
  style: StyleId,
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  look: Look,
  depth: number,
): void {
  const parts: { p: V3; rr: number; color: string }[] = [
    { p: [0, 0, 0], rr: r * 0.5, color: atomColor(look.c, "S") },
  ];
  for (const d of SO4_DIRS)
    parts.push({
      p: [d[0] * r * 0.56, d[1] * r * 0.56, d[2] * r * 0.56],
      rr: r * 0.45,
      color: atomColor(look.c, "O"),
    });
  parts.sort((a, b) => a.p[2] - b.p[2]);
  for (const q of parts)
    paintSphere(style, g, x + q.p[0], y - q.p[1], q.rr, q.color, look, depth);
}

/** Text mit Kontur (für Vorzeichen auf kleinen Kugeln). */
function haloText(
  g: CanvasRenderingContext2D,
  s: string,
  x: number,
  y: number,
  fill: string,
  halo: string,
  width: number,
): void {
  g.lineJoin = "round";
  g.strokeStyle = halo;
  g.lineWidth = width;
  g.strokeText(s, x, y);
  g.fillStyle = fill;
  g.fillText(s, x, y);
}

export interface IonPaintOptions {
  /** Symbol auf die Kugel (ab etwa 11 px Radius) */
  label?: boolean;
  /** Schatten (A, B) */
  shadow?: boolean;
  /** Tiefe 0…1 (nur C) */
  depth?: number;
}

/** Grenze, ab der das Elementsymbol auf das Ion passt. */
export const SMALL_R = 11;

/** Ion im gewählten Stil (Kugel bzw. SO₄²⁻-Tetraeder, Ladung, Beschriftung). */
export function paintIon(
  style: StyleId,
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  key: IonKey,
  look: Look,
  o: IonPaintOptions = {},
): void {
  const t = look.t;
  const def = IONS[key];
  const fill = ionFill(key, look, style);
  const cc = chargeColor(def.charge, t);
  const sign = ionChargeLabel(def.charge);
  const small = r < SMALL_R;
  const label =
    o.label !== false && !small && (key !== "so4" || style === "ist");
  const depth = o.depth ?? 0;
  g.save();
  g.textAlign = "center";
  g.textBaseline = "middle";
  if (style === "ist") {
    if (key === "so4") {
      paintSulfate(style, g, x, y, r, look, 0);
      drawChargeBadge(
        g,
        x + r * 0.72,
        y - r * 0.72,
        def.charge,
        Math.max(7, Math.min(r * 0.42, 14)),
        t,
      );
    } else {
      drawAtom(g, {
        symbol: def.symbol,
        x,
        y,
        charge: def.charge,
        radius: r,
        scale: 1,
        colors: look.c,
        theme: t,
        label,
        shadow: o.shadow !== false,
      });
    }
    g.restore();
    return;
  }
  if (style === "illu") {
    // Leuchthof in der Ladungsfarbe
    const halo = g.createRadialGradient(x, y, r * 0.7, x, y, r * 1.75);
    halo.addColorStop(
      0,
      withAlpha(cc, (t.dark ? 0.5 : 0.38) * (1 - depth * 0.5)),
    );
    halo.addColorStop(1, withAlpha(cc, 0));
    g.fillStyle = halo;
    disc(g, x, y, r * 1.75);
    g.fill();
  }
  if (o.shadow !== false) dropShadow(style, g, x, y, r, t);
  if (key === "so4") paintSulfate(style, g, x, y, r, look, depth);
  else paintSphere(style, g, x, y, r, fill, look, depth);

  if (style === "flat") {
    // Ladungsring mit Abstand (Lücke in Grundfarbe)
    const w = Math.max(1.8, r * 0.14);
    const gap = Math.max(1.2, r * 0.08);
    g.strokeStyle = t.bg;
    g.lineWidth = gap;
    disc(g, x, y, r + gap / 2);
    g.stroke();
    g.strokeStyle = cc;
    g.lineWidth = w;
    disc(g, x, y, r + gap + w / 2);
    g.stroke();
  }

  const symbolFont = (size: number) => `700 ${size}px ${t.font}`;
  if (label) {
    const text = key === "so4" ? "SO₄" : def.label;
    const size =
      key === "so4"
        ? Math.max(9, r * 0.42)
        : Math.max(9, Math.min(r * 0.78, 24));
    g.font = symbolFont(size);
    const on = key === "so4" ? atomColor(look.c, "S") : fill;
    if (style === "flat") {
      // Symbol und hochgestellte Ladung als ein Schriftzug
      const fs = size * 0.62;
      const w = g.measureText(text).width;
      g.font = symbolFont(fs);
      const ws = g.measureText(sign).width;
      const x0 = x - (w + ws) / 2;
      g.textAlign = "left";
      g.font = symbolFont(size);
      g.fillStyle = labelColorOn(on, t);
      g.fillText(text, x0, y + size * 0.05);
      g.font = symbolFont(fs);
      g.fillText(sign, x0 + w + 0.5, y - size * 0.32);
      g.textAlign = "center";
    } else {
      const col = labelColorOn(on, t);
      if (style === "glossy" && col === "#ffffff") {
        g.fillStyle = "rgba(0,0,0,0.35)";
        g.fillText(text, x + 0.8, y + size * 0.05 + 1);
      }
      g.fillStyle = col;
      g.fillText(text, x, y + size * 0.05);
    }
  }

  if (small || (!label && style === "flat")) {
    // Vorzeichen mittig, gut lesbar auch bei 6 px
    const fs = Math.min(15, Math.max(8, r * (sign.length > 1 ? 1.05 : 1.45)));
    g.font = `800 ${fs}px ${t.font}`;
    if (style === "flat") {
      g.fillStyle = labelColorOn(fill, t);
      g.fillText(sign, x, y + fs * 0.06);
    } else {
      haloText(
        g,
        sign,
        x,
        y + fs * 0.06,
        "#ffffff",
        withAlpha(mixColor(cc, "#000000", 0.45), 0.85),
        Math.max(2, fs * 0.28),
      );
    }
    if (style === "glossy") {
      // feiner Ring in Ladungsfarbe, damit Kation/Anion auch winzig unterscheidbar sind
      g.strokeStyle = cc;
      g.lineWidth = 1.4;
      disc(g, x, y, r + 1);
      g.stroke();
    }
  } else if (style === "glossy") {
    // Ladungsabzeichen: Verlauf, weißer Ring, kleiner Schatten
    const br = Math.max(6.5, Math.min(r * 0.36, 11));
    g.font = `800 ${br * 1.2}px ${t.font}`;
    const w = Math.max(br * 2, g.measureText(sign).width + br * 0.9);
    const bx = x + r * 0.74;
    const by = y - r * 0.74;
    g.fillStyle = "rgba(0,0,0,0.25)";
    pill(g, bx - w / 2 + 0.6, by - br + 1.2, w, br * 2);
    g.fill();
    const bg = g.createLinearGradient(bx, by - br, bx, by + br);
    bg.addColorStop(0, mixColor(cc, "#ffffff", 0.25));
    bg.addColorStop(1, mixColor(cc, "#000000", 0.15));
    g.fillStyle = bg;
    pill(g, bx - w / 2, by - br, w, br * 2);
    g.fill();
    g.strokeStyle = t.dark ? mixColor("#ffffff", t.bg, 0.25) : "#ffffff";
    g.lineWidth = 1.5;
    g.stroke();
    g.fillStyle = "#ffffff";
    g.fillText(sign, bx, by + br * 0.07);
  } else if (style === "illu") {
    // hochgestellte Ladung in Ladungsfarbe, ohne Kasten
    const fs = Math.max(10, Math.min(r * 0.55, 15));
    g.font = `800 ${fs}px ${t.font}`;
    g.textAlign = "left";
    haloText(
      g,
      sign,
      x + r * 0.78,
      y - r * 0.82,
      mixColor(cc, t.text, t.dark ? 0 : 0.15),
      t.bg,
      3,
    );
  }
  g.restore();
}

function pill(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
): void {
  const r = Math.min(h / 2, w / 2);
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}

/* ------------------------------------------------------------------ */
/* Wasser und Hydrathülle                                              */
/* ------------------------------------------------------------------ */

const HALF_ANGLE = (104.5 / 2) * (Math.PI / 180);

/** Wassermolekül: O bei (x, y), die H-Atome in Richtung `ang` (Winkelhalbierende). */
export function paintWater(
  style: StyleId,
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  rw: number,
  ang: number,
  look: Look,
  depth = 0,
): void {
  const d = rw * 0.8;
  const rh = rw * 0.62;
  const o = atomColor(look.c, "O");
  const h = atomColor(look.c, "H");
  paintSphere(style, g, x, y, rw, o, look, depth);
  for (const s of [-1, 1])
    paintSphere(
      style,
      g,
      x + Math.cos(ang + s * HALF_ANGLE) * d,
      y + Math.sin(ang + s * HALF_ANGLE) * d,
      rh,
      h,
      look,
      depth,
    );
}

interface ShellMol {
  x: number;
  y: number;
  ang: number;
  front: boolean;
}

/** Lage der Wassermoleküle der Hydrathülle: Kation – O zum Ion; Anion – ein H zum Ion. */
export function shellLayout(key: IonKey, r: number, rw: number): ShellMol[] {
  const charge = IONS[key].charge;
  const n = key === "so4" ? 8 : 6;
  const out: ShellMol[] = [];
  const d = rw * 0.8;
  const rh = rw * 0.62;
  for (let i = 0; i < n; i++) {
    const phi = (i / n) * TAU + 0.3;
    const front = i % 2 === 0;
    const k = front ? 1 : 0.9;
    const ux = Math.cos(phi);
    const uy = Math.sin(phi);
    if (charge > 0) {
      const dist = (r + rw * 0.95) * k;
      out.push({ x: ux * dist, y: uy * dist, ang: phi, front });
    } else {
      const dist = (r + rh * 0.8 + d * 0.95) * k;
      // H₁ zeigt genau zum Ion: Winkelhalbierende um den halben H-O-H-Winkel gedreht
      out.push({
        x: ux * dist,
        y: uy * dist,
        ang: phi + Math.PI + HALF_ANGLE,
        front,
      });
    }
  }
  return out;
}

/** Hydrathülle: erst die hinteren, dann (nach dem Ion) die vorderen Moleküle zeichnen. */
export function paintShell(
  style: StyleId,
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  key: IonKey,
  r: number,
  rw: number,
  look: Look,
  front: boolean,
  depth = 0,
): void {
  for (const m of shellLayout(key, r, rw)) {
    if (m.front !== front) continue;
    g.save();
    if (!front) g.globalAlpha *= style === "illu" ? 0.7 : 0.88;
    paintWater(
      style,
      g,
      x + m.x,
      y + m.y,
      front ? rw : rw * 0.92,
      m.ang,
      look,
      style === "illu" ? Math.min(1, depth + (front ? 0 : 0.45)) : 0,
    );
    g.restore();
  }
}

/* ------------------------------------------------------------------ */
/* Vorgerenderte Bilder                                                */
/* ------------------------------------------------------------------ */

interface Sprite {
  img: HTMLCanvasElement;
  half: number;
}
const cache = new Map<string, Sprite>();

function sprite(
  key: string,
  half: number,
  look: Look,
  paint: (g: CanvasRenderingContext2D) => void,
): Sprite {
  const k = `${key}|${look.t.dark ? 1 : 0}|${look.t.bg}|${look.dpr}`;
  let hit = cache.get(k);
  if (!hit) {
    if (cache.size > 600) cache.clear();
    const { canvas, g } = offscreenCanvas(half * 2, half * 2, look.dpr);
    g.translate(half, half);
    paint(g);
    hit = { img: canvas, half };
    cache.set(k, hit);
  }
  return hit;
}

function blit(
  g: CanvasRenderingContext2D,
  s: Sprite,
  x: number,
  y: number,
  scale = 1,
): void {
  const h = s.half * scale;
  g.drawImage(s.img, x - h, y - h, h * 2, h * 2);
}

function blitRotated(
  g: CanvasRenderingContext2D,
  s: Sprite,
  x: number,
  y: number,
  ang: number,
  scale = 1,
): void {
  const c = Math.cos(ang) * scale;
  const si = Math.sin(ang) * scale;
  const m = g.getTransform();
  g.transform(c, si, -si, c, x, y);
  g.drawImage(s.img, -s.half, -s.half, s.half * 2, s.half * 2);
  g.setTransform(m);
}

export function ionSprite(
  style: StyleId,
  key: IonKey,
  r: number,
  look: Look,
  depth = 0,
  label = true,
): Sprite {
  return sprite(
    `ion|${style}|${key}|${r.toFixed(1)}|${depth}|${label ? 1 : 0}`,
    Math.ceil(r * 1.9 + 8),
    look,
    (g) => paintIon(style, g, 0, 0, r, key, look, { depth, label }),
  );
}
export function shellSprite(
  style: StyleId,
  key: IonKey,
  r: number,
  rw: number,
  look: Look,
  front: boolean,
  depth = 0,
): Sprite {
  return sprite(
    `shell|${style}|${key}|${r.toFixed(1)}|${rw.toFixed(1)}|${front ? 1 : 0}|${depth}`,
    Math.ceil(r + rw * 3.2 + 4),
    look,
    (g) => paintShell(style, g, 0, 0, key, r, rw, look, front, depth),
  );
}
export function waterSprite(
  style: StyleId,
  rw: number,
  look: Look,
  depth = 0,
): Sprite {
  return sprite(
    `w|${style}|${rw.toFixed(1)}|${depth}`,
    Math.ceil(rw * 1.9 + 3),
    look,
    (g) => paintWater(style, g, -rw * 0.3, 0, rw, 0, look, depth),
  );
}
export function sphereSprite(
  style: StyleId,
  color: string,
  r: number,
  look: Look,
  depth = 0,
  label = "",
  shadow = false,
): Sprite {
  return sprite(
    `s|${style}|${color}|${r.toFixed(1)}|${depth}|${label}|${shadow ? 1 : 0}`,
    Math.ceil(r * 1.5 + 4),
    look,
    (g) => {
      if (shadow) dropShadow(style, g, 0, 0, r, look.t);
      paintSphere(style, g, 0, 0, r, color, look, depth);
      if (label && r >= 9) {
        const size = Math.max(8, Math.min(r * 0.8, 24));
        g.font = `${style === "flat" ? 700 : 600} ${size}px ${look.t.font}`;
        g.textAlign = "center";
        g.textBaseline = "middle";
        g.fillStyle = labelColorOn(
          mixColor(color, look.t.bg, style === "illu" ? 0.5 * depth : 0),
          look.t,
        );
        g.fillText(label, 0, size * 0.05);
      }
    },
  );
}

/** Hydratisiertes Ion (Hülle hinten, Ion, Hülle vorn); Hülle drehbar. */
export function drawHydrated(
  style: StyleId,
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  key: IonKey,
  r: number,
  rw: number,
  look: Look,
  ang: number,
  depth = 0,
  shellAlpha = 1,
  scale = 1,
  label = true,
): void {
  if (shellAlpha > 0.01) {
    const a = g.globalAlpha;
    g.globalAlpha = a * shellAlpha;
    blitRotated(
      g,
      shellSprite(style, key, r, rw, look, false, depth),
      x,
      y,
      ang,
      scale,
    );
    g.globalAlpha = a;
  }
  blit(g, ionSprite(style, key, r, look, depth, label), x, y, scale);
  if (shellAlpha > 0.01) {
    const a = g.globalAlpha;
    g.globalAlpha = a * shellAlpha;
    blitRotated(
      g,
      shellSprite(style, key, r, rw, look, true, depth),
      x,
      y,
      ang,
      scale,
    );
    g.globalAlpha = a;
  }
}

/* ------------------------------------------------------------------ */
/* Hintergründe                                                        */
/* ------------------------------------------------------------------ */

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

function roundPath(g: CanvasRenderingContext2D, b: Box, r: number): void {
  roundRect(g, b.x, b.y, b.w, b.h, r);
}

/** Wasser als Hintergrund (vorgerendert je Größe). */
export function drawWaterBack(
  style: StyleId,
  g: CanvasRenderingContext2D,
  b: Box,
  look: Look,
): void {
  const t = look.t;
  if (style === "ist") {
    g.save();
    g.strokeStyle = t.axis;
    g.lineWidth = 2;
    g.strokeRect(b.x - 1, b.y - 1, b.w + 2, b.h + 2);
    g.restore();
    return;
  }
  const key = `backimg|${style}|${Math.round(b.w)}|${Math.round(b.h)}|${t.dark ? 1 : 0}|${t.bg}|${look.dpr}`;
  let img = backCache.get(key);
  if (!img) {
    const { canvas, g: c } = offscreenCanvas(b.w, b.h, look.dpr);
    paintWaterBack(style, c, { x: 0, y: 0, w: b.w, h: b.h }, t);
    img = canvas;
    if (backCache.size > 40) backCache.clear();
    backCache.set(key, img);
  }
  g.drawImage(img, b.x, b.y, b.w, b.h);
}
const backCache = new Map<string, HTMLCanvasElement>();

function paintWaterBack(
  style: StyleId,
  g: CanvasRenderingContext2D,
  b: Box,
  t: ChemTheme,
): void {
  const water = t.series[0]!;
  const rad = 12;
  if (style === "glossy") {
    const grad = g.createLinearGradient(0, b.y, 0, b.y + b.h);
    grad.addColorStop(0, mixColor(water, t.bg, t.dark ? 0.8 : 0.9));
    grad.addColorStop(1, mixColor(water, t.bg, t.dark ? 0.62 : 0.76));
    g.fillStyle = grad;
    roundPath(g, b, rad);
    g.fill();
    g.save();
    roundPath(g, b, rad);
    g.clip();
    // Innenschatten am Rand
    g.strokeStyle = withAlpha(
      mixColor(water, "#000000", 0.4),
      t.dark ? 0.5 : 0.18,
    );
    g.lineWidth = 10;
    roundPath(g, { x: b.x - 4, y: b.y - 4, w: b.w + 8, h: b.h + 8 }, rad + 4);
    g.stroke();
    // Lichtkante oben
    const hl = g.createLinearGradient(0, b.y, 0, b.y + 26);
    hl.addColorStop(0, withAlpha("#ffffff", t.dark ? 0.16 : 0.55));
    hl.addColorStop(1, withAlpha("#ffffff", 0));
    g.fillStyle = hl;
    g.fillRect(b.x, b.y, b.w, 26);
    g.restore();
    g.strokeStyle = withAlpha(mixColor(water, t.text, 0.3), 0.45);
    g.lineWidth = 1.2;
    roundPath(g, b, rad);
    g.stroke();
  } else if (style === "flat") {
    g.fillStyle = mixColor(water, t.bg, t.dark ? 0.82 : 0.9);
    roundPath(g, b, 8);
    g.fill();
    g.strokeStyle = mixColor(water, t.bg, t.dark ? 0.4 : 0.55);
    g.lineWidth = 1.5;
    roundPath(g, b, 8);
    g.stroke();
  } else {
    const grad = g.createRadialGradient(
      b.x + b.w * 0.35,
      b.y + b.h * 0.2,
      10,
      b.x + b.w * 0.5,
      b.y + b.h * 0.5,
      Math.hypot(b.w, b.h) * 0.62,
    );
    grad.addColorStop(0, mixColor(water, t.bg, t.dark ? 0.78 : 0.92));
    grad.addColorStop(
      1,
      mixColor(water, t.dark ? "#000000" : t.bg, t.dark ? 0.72 : 0.72),
    );
    g.fillStyle = grad;
    roundPath(g, b, rad);
    g.fill();
    g.save();
    roundPath(g, b, rad);
    g.clip();
    // Lichtbahnen (Kaustik), sehr zart
    const rnd = seededRandom(7);
    g.globalCompositeOperation = t.dark ? "lighter" : "source-over";
    for (let i = 0; i < 5; i++) {
      const x0 = b.x + rnd() * b.w;
      const w = 18 + rnd() * 40;
      const lg = g.createLinearGradient(x0, b.y, x0 + w, b.y);
      lg.addColorStop(0, withAlpha("#ffffff", 0));
      lg.addColorStop(0.5, withAlpha("#ffffff", t.dark ? 0.035 : 0.18));
      lg.addColorStop(1, withAlpha("#ffffff", 0));
      g.fillStyle = lg;
      g.beginPath();
      g.moveTo(x0, b.y);
      g.lineTo(x0 + w, b.y);
      g.lineTo(x0 + w - b.h * 0.35, b.y + b.h);
      g.lineTo(x0 - b.h * 0.35, b.y + b.h);
      g.closePath();
      g.fill();
    }
    g.restore();
    g.strokeStyle = withAlpha(mixColor(water, t.text, 0.4), 0.35);
    g.lineWidth = 1;
    roundPath(g, b, rad);
    g.stroke();
  }
}

/* ------------------------------------------------------------------ */
/* Brownsche Bewegung                                                  */
/* ------------------------------------------------------------------ */

export interface SceneItem {
  key: ParticleKey;
  hyd: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  a: number;
  va: number;
  /** Tiefe 0 (vorn) … 1 (hinten), für C */
  z: number;
}

export class BrownScene {
  readonly items: SceneItem[] = [];
  private readonly rnd: () => number;
  constructor(
    public w: number,
    public h: number,
    seed: number,
    spec: readonly { key: ParticleKey; n: number; hyd?: number }[],
  ) {
    this.rnd = seededRandom(seed);
    for (const s of spec) {
      for (let i = 0; i < s.n; i++) {
        this.items.push({
          key: s.key,
          hyd: this.rnd() < (s.hyd ?? 0),
          x: this.rnd() * w,
          y: this.rnd() * h,
          vx: 0,
          vy: 0,
          a: this.rnd() * TAU,
          va: (this.rnd() - 0.5) * 1.2,
          z: Math.floor(this.rnd() * 3) / 2,
        });
      }
    }
    this.items.sort((p, q) => q.z - p.z);
  }
  private gauss(): number {
    const u = Math.max(1e-9, this.rnd());
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(TAU * this.rnd());
  }
  step(dt: number, margin = 10): void {
    const gamma = 2.2;
    for (const p of this.items) {
      const mob = p.key === "w" ? 1.6 : p.hyd ? 0.6 : 1;
      const kick = 60 * mob * Math.sqrt(dt);
      p.vx += this.gauss() * kick - p.vx * gamma * dt;
      p.vy += this.gauss() * kick - p.vy * gamma * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.a += p.va * dt * mob;
      if (p.x < margin) ((p.x = margin), (p.vx = Math.abs(p.vx)));
      if (p.x > this.w - margin)
        ((p.x = this.w - margin), (p.vx = -Math.abs(p.vx)));
      if (p.y < margin) ((p.y = margin), (p.vy = Math.abs(p.vy)));
      if (p.y > this.h - margin)
        ((p.y = this.h - margin), (p.vy = -Math.abs(p.vy)));
    }
  }
}

/** Radius eines Ions in px für die kleine Darstellung (r ≈ 6–11 px). */
export function smallRadius(key: IonKey): number {
  return 4 + IONS[key].pm * 0.03;
}

export function drawBrownScene(
  style: StyleId,
  g: CanvasRenderingContext2D,
  scene: BrownScene,
  b: Box,
  look: Look,
  rOf: (k: IonKey) => number = smallRadius,
  rw = 4.2,
): void {
  drawWaterBack(style, g, b, look);
  g.save();
  g.beginPath();
  g.rect(b.x, b.y, b.w, b.h);
  g.clip();
  for (const p of scene.items) {
    const depth = style === "illu" ? p.z : 0;
    const sc = style === "illu" ? 1 - 0.18 * p.z : 1;
    const x = b.x + p.x;
    const y = b.y + p.y;
    if (p.key === "w") {
      if (style === "ist") {
        blitRotated(g, waterSprite(style, rw, look, 0), x, y, p.a);
      } else {
        const a = g.globalAlpha;
        g.globalAlpha = a * (style === "illu" ? 0.9 : 0.55);
        blitRotated(g, waterSprite(style, rw, look, depth), x, y, p.a, sc);
        g.globalAlpha = a;
      }
    } else if (p.hyd) {
      drawHydrated(
        style,
        g,
        x,
        y,
        p.key,
        rOf(p.key),
        rw,
        look,
        p.a,
        depth,
        1,
        sc,
      );
    } else {
      blit(g, ionSprite(style, p.key, rOf(p.key), look, depth), x, y, sc);
    }
  }
  g.restore();
}

/* ------------------------------------------------------------------ */
/* NaCl-Gitter aus Kugeln (Perspektive mit Fluchtpunkt)                */
/* ------------------------------------------------------------------ */

export function drawLatticeCube(
  style: StyleId,
  g: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  yaw: number,
  look: Look,
  n = 4,
): void {
  const rNa = 102;
  const rCl = 181;
  const a = size / (n - 1 + 0.9); // Gitterabstand Na–Cl in px
  const k = (a / (rNa + rCl)) * 0.92;
  const F = size * 3.2;
  const pts: { x: number; y: number; z: number; na: boolean }[] = [];
  for (let i = 0; i < n; i++)
    for (let j = 0; j < n; j++)
      for (let l = 0; l < n; l++) {
        const p0: V3 = [
          (i - (n - 1) / 2) * a,
          (j - (n - 1) / 2) * a,
          (l - (n - 1) / 2) * a,
        ];
        const p = rotX(rotY(p0, yaw), -0.42);
        pts.push({ x: p[0], y: p[1], z: p[2], na: (i + j + l) % 2 === 0 });
      }
  pts.sort((p, q) => p.z - q.z);
  const zMax = size * 0.9;
  for (const p of pts) {
    const persp = F / (F - p.z);
    const x = cx + p.x * persp;
    const y = cy - p.y * persp;
    const r0 = (p.na ? rNa : rCl) * k;
    const color = atomColor(look.c, p.na ? "Na" : "Cl");
    let depth = 0;
    if (style === "illu")
      depth =
        Math.round(Math.min(1, Math.max(0, (zMax / 2 - p.z) / zMax)) * 2) / 2;
    const s = sphereSprite(
      style,
      color,
      Math.round(r0 * 2) / 2,
      look,
      depth,
      "",
      false,
    );
    blit(g, s, x, y, persp);
  }
}

/* ------------------------------------------------------------------ */
/* Kristallkörper (Polyeder, isometrisch/orthografisch)                */
/* ------------------------------------------------------------------ */

interface Solid {
  v: V3[];
  f: number[][];
}

function cubeSolid(): Solid {
  const v: V3[] = [];
  const f: number[][] = [];
  const quad: [number, number][] = [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ];
  for (let axis = 0; axis < 3; axis++)
    for (const sgn of [-1, 1]) {
      const idx: number[] = [];
      for (const [u, w] of quad) {
        const p: V3 = [0, 0, 0];
        p[axis] = sgn;
        p[(axis + 1) % 3] = u;
        p[(axis + 2) % 3] = w;
        idx.push(v.length);
        v.push(p);
      }
      f.push(idx);
    }
  return { v, f };
}

/** Schiefe, abgeflachte Sechseckssäule (Kandis, monoklin angedeutet). */
function prismSolid(len: number, flat: number, shear: number): Solid {
  const v: V3[] = [];
  const f: number[][] = [];
  for (const sx of [-1, 1]) {
    for (let i = 0; i < 6; i++) {
      const phi = (i / 6) * TAU + Math.PI / 6;
      const y = Math.cos(phi);
      const z = Math.sin(phi) * flat;
      v.push([sx * len + shear * y, y, z]);
    }
  }
  for (let i = 0; i < 6; i++) {
    const j = (i + 1) % 6;
    f.push([i, j, j + 6, i + 6]);
  }
  f.push([0, 1, 2, 3, 4, 5], [6, 7, 8, 9, 10, 11]);
  return { v, f };
}

const LIGHT: V3 = (() => {
  const l: V3 = [-0.5, 0.8, 0.55];
  const n = Math.hypot(...l);
  return [l[0] / n, l[1] / n, l[2] / n];
})();

function sub(a: V3, b: V3): V3 {
  return [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
}
function cross(a: V3, b: V3): V3 {
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
}
function dot(a: V3, b: V3): number {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}
function norm(a: V3): V3 {
  const n = Math.hypot(...a) || 1;
  return [a[0] / n, a[1] / n, a[2] / n];
}

export interface SolidOptions {
  cx: number;
  cy: number;
  /** px je Modelleinheit */
  s: number;
  yaw: number;
  pitch: number;
  /** Streckung je Achse */
  dims?: V3;
  color: string;
  look: Look;
  /** Oberfläche aus Zuckerkörnern */
  grains?: boolean;
  /** Wachstumsstufen auf den Flächen (Salzwürfel) */
  steps?: boolean;
  /** Schatten zeichnen (Standard ja) */
  shadow?: boolean;
  seed?: number;
}

interface Face2 {
  pts: [number, number][];
  n: V3;
  lam: number;
  front: boolean;
  center: V3;
}

function projectSolid(
  solid: Solid,
  o: SolidOptions,
): { faces: Face2[]; pts: [number, number][]; rot: V3[] } {
  const d = o.dims ?? [1, 1, 1];
  const rot = solid.v.map((p) =>
    rotX(rotY([p[0] * d[0], p[1] * d[1], p[2] * d[2]], o.yaw), o.pitch),
  );
  const pts = rot.map(
    (p) => [o.cx + p[0] * o.s, o.cy - p[1] * o.s] as [number, number],
  );
  const faces = solid.f.map((idx) => {
    const a = rot[idx[0]!]!;
    const b = rot[idx[1]!]!;
    const c = rot[idx[2]!]!;
    const center: V3 = [0, 0, 0];
    for (const i of idx)
      for (let k = 0; k < 3; k++)
        center[k] = center[k]! + rot[i]![k]! / idx.length;
    let n = norm(cross(sub(b, a), sub(c, a)));
    if (dot(n, center) < 0) n = [-n[0], -n[1], -n[2]];
    return {
      pts: idx.map((i) => pts[i]!),
      n,
      lam: Math.max(0, dot(n, LIGHT)),
      front: n[2] > 1e-6,
      center,
    };
  });
  return { faces, pts, rot };
}

function polyPath(
  g: CanvasRenderingContext2D,
  pts: readonly [number, number][],
): void {
  g.beginPath();
  pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.closePath();
}

function tone(color: string, lam: number, t: ChemTheme): string {
  const k = lam - 0.55;
  return k > 0
    ? mixColor(color, "#ffffff", Math.min(0.7, k * (t.dark ? 0.9 : 1.2)))
    : mixColor(color, "#000000", Math.min(0.45, -k * (t.dark ? 0.7 : 0.5)));
}

/** Konvexe Hülle (für den langen Schatten in B). */
function hull(points: [number, number][]): [number, number][] {
  const p = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const crossZ = (
    o: [number, number],
    a: [number, number],
    b: [number, number],
  ) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lower: [number, number][] = [];
  for (const q of p) {
    while (
      lower.length >= 2 &&
      crossZ(lower[lower.length - 2]!, lower[lower.length - 1]!, q) <= 0
    )
      lower.pop();
    lower.push(q);
  }
  const upper: [number, number][] = [];
  for (let i = p.length - 1; i >= 0; i--) {
    const q = p[i]!;
    while (
      upper.length >= 2 &&
      crossZ(upper[upper.length - 2]!, upper[upper.length - 1]!, q) <= 0
    )
      upper.pop();
    upper.push(q);
  }
  return lower.slice(0, -1).concat(upper.slice(0, -1));
}

/** Kornstruktur eines Zuckerwürfels (Kachel, vorgerendert). */
function grainTile(
  style: StyleId,
  color: string,
  look: Look,
  seed: number,
): HTMLCanvasElement {
  const T = 96;
  const key = `grain|${style}|${color}|${seed}|${look.t.dark ? 1 : 0}|${look.dpr}`;
  let img = backCache.get(key);
  if (img) return img;
  const { canvas, g } = offscreenCanvas(T, T, look.dpr);
  g.fillStyle = mixColor(color, "#000000", 0.06);
  g.fillRect(0, 0, T, T);
  const rnd = seededRandom(seed);
  const n = 520;
  for (let i = 0; i < n; i++) {
    const x = rnd() * T;
    const y = rnd() * T;
    const s = 2 + rnd() * 4.2;
    const ang = rnd() * Math.PI;
    let c: string;
    const v = rnd();
    if (style === "flat")
      c =
        v < 0.33
          ? mixColor(color, "#000000", 0.12)
          : v < 0.8
            ? color
            : mixColor(color, "#ffffff", 0.6);
    else
      c =
        v < 0.5
          ? mixColor(color, "#000000", 0.05 + v * 0.25)
          : mixColor(color, "#ffffff", (v - 0.5) * 1.6);
    g.save();
    g.translate(x, y);
    g.rotate(ang);
    g.fillStyle = c;
    g.beginPath();
    g.moveTo(-s / 2, 0);
    g.lineTo(0, -s * 0.36);
    g.lineTo(s / 2, 0);
    g.lineTo(0, s * 0.36);
    g.closePath();
    g.fill();
    if (style !== "flat" && v > 0.93) {
      g.fillStyle = "rgba(255,255,255,0.95)";
      g.fillRect(-0.6, -0.6, 1.2, 1.2);
    }
    g.restore();
  }
  backCache.set(key, canvas);
  return canvas;
}

function sparkle(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  s: number,
  alpha: number,
): void {
  g.save();
  g.fillStyle = `rgba(255,255,255,${alpha})`;
  g.beginPath();
  g.moveTo(x - s, y);
  g.quadraticCurveTo(x, y, x, y - s);
  g.quadraticCurveTo(x, y, x + s, y);
  g.quadraticCurveTo(x, y, x, y + s);
  g.quadraticCurveTo(x, y, x - s, y);
  g.fill();
  g.restore();
}

export function drawSolid(
  style: StyleId,
  g: CanvasRenderingContext2D,
  solid: Solid,
  o: SolidOptions,
): void {
  const t = o.look.t;
  const { faces, pts, rot } = projectSolid(solid, o);
  const front = faces
    .filter((f) => f.front)
    .sort((a, b) => a.center[2] - b.center[2]);
  const back = faces.filter((f) => !f.front);
  let bottom = -Infinity;
  let minX = Infinity;
  let maxX = -Infinity;
  for (const [x, y] of pts) {
    bottom = Math.max(bottom, y);
    minX = Math.min(minX, x);
    maxX = Math.max(maxX, x);
  }
  const width = maxX - minX;
  g.save();
  g.lineJoin = "round";

  // Schatten
  if (o.shadow !== false) {
    if (style === "flat") {
      const sh = pts.concat(
        pts.map(
          ([x, y]) => [x + width * 0.28, y + width * 0.16] as [number, number],
        ),
      );
      polyPath(g, hull(sh));
      g.fillStyle = t.dark ? "rgba(0,0,0,0.28)" : withAlpha(t.text, 0.08);
      g.fill();
    } else {
      const cx = (minX + maxX) / 2 + width * 0.08;
      const grad = g.createRadialGradient(
        cx,
        bottom,
        0,
        cx,
        bottom,
        width * 0.62,
      );
      grad.addColorStop(0, t.dark ? "rgba(0,0,0,0.55)" : "rgba(15,25,45,0.28)");
      grad.addColorStop(1, "rgba(0,0,0,0)");
      g.fillStyle = grad;
      g.beginPath();
      g.ellipse(cx, bottom, width * 0.62, width * 0.13, 0, 0, TAU);
      g.fill();
      if (style === "illu") {
        // Kaustik: gebündeltes Licht im Schatten
        const cg = g.createRadialGradient(
          cx + width * 0.12,
          bottom,
          0,
          cx + width * 0.12,
          bottom,
          width * 0.22,
        );
        cg.addColorStop(
          0,
          withAlpha(mixColor(o.color, "#ffffff", 0.5), t.dark ? 0.35 : 0.6),
        );
        cg.addColorStop(1, withAlpha(o.color, 0));
        g.fillStyle = cg;
        g.beginPath();
        g.ellipse(
          cx + width * 0.12,
          bottom,
          width * 0.22,
          width * 0.05,
          0,
          0,
          TAU,
        );
        g.fill();
      }
    }
  }

  if (style === "illu") {
    // Rückseiten durchscheinend
    for (const f of back) {
      polyPath(g, f.pts);
      g.fillStyle = withAlpha(mixColor(o.color, t.bg, 0.3), 0.16);
      g.fill();
    }
    g.setLineDash([3, 3]);
    g.strokeStyle = withAlpha(mixColor(o.color, t.text, 0.5), 0.35);
    g.lineWidth = 0.9;
    for (const f of back) {
      polyPath(g, f.pts);
      g.stroke();
    }
    g.setLineDash([]);
  }

  const rnd = seededRandom(o.seed ?? 3);
  for (const f of front) {
    const base = tone(o.color, f.lam, t);
    polyPath(g, f.pts);
    if (style === "flat") {
      const q = f.lam > 0.7 ? 0.85 : f.lam > 0.35 ? 0.5 : 0.15;
      g.fillStyle = tone(o.color, q, t);
      g.fill();
    } else if (style === "glossy") {
      const [p0, , p2] = [f.pts[0]!, f.pts[1]!, f.pts[2]!];
      const lg = g.createLinearGradient(p0[0], p0[1], p2[0], p2[1]);
      lg.addColorStop(0, mixColor(base, "#ffffff", 0.18));
      lg.addColorStop(1, mixColor(base, "#000000", 0.12));
      g.fillStyle = lg;
      g.fill();
    } else {
      const lg = g.createLinearGradient(
        f.pts[0]![0],
        f.pts[0]![1],
        f.pts[2]![0],
        f.pts[2]![1],
      );
      lg.addColorStop(0, withAlpha(mixColor(base, "#ffffff", 0.25), 0.55));
      lg.addColorStop(1, withAlpha(base, 0.82));
      g.fillStyle = lg;
      g.fill();
    }
    if (o.grains && f.pts.length === 4) {
      // Körnung auf die Fläche abbilden (Parallelogramm, affin)
      const tile = grainTile(
        style,
        o.color,
        o.look,
        (o.seed ?? 1) + front.indexOf(f),
      );
      const [p0, p1, , p3] = f.pts as [number, number][];
      g.save();
      polyPath(g, f.pts);
      g.clip();
      const T = 96;
      const m = g.getTransform();
      g.transform(
        (p1![0] - p0![0]) / T,
        (p1![1] - p0![1]) / T,
        (p3![0] - p0![0]) / T,
        (p3![1] - p0![1]) / T,
        p0![0],
        p0![1],
      );
      g.drawImage(tile, 0, 0, T, T);
      g.setTransform(m);
      // Licht der Fläche darüber
      g.fillStyle =
        f.lam < 0.55
          ? `rgba(0,0,0,${(0.55 - f.lam) * (t.dark ? 0.9 : 0.6)})`
          : `rgba(255,255,255,${(f.lam - 0.55) * 0.5})`;
      polyPath(g, f.pts);
      g.fill();
      g.restore();
    }
    if (o.steps && f.pts.length === 4) {
      // Wachstumsstufen (Trichterkristall)
      const c2 = f.pts.reduce(
        (s, p) => [s[0] + p[0] / 4, s[1] + p[1] / 4],
        [0, 0],
      );
      for (const k of [0.72, 0.46, 0.22]) {
        const inset = f.pts.map(
          ([x, y]) =>
            [c2[0] + (x - c2[0]) * k, c2[1] + (y - c2[1]) * k] as [
              number,
              number,
            ],
        );
        polyPath(g, inset);
        g.strokeStyle = withAlpha("#ffffff", style === "flat" ? 0.6 : 0.45);
        g.lineWidth = style === "flat" ? 1.2 : 1;
        g.stroke();
        g.save();
        g.translate(0.8, 0.9);
        polyPath(g, inset);
        g.strokeStyle = withAlpha(
          mixColor(o.color, "#000000", 0.6),
          style === "flat" ? 0.25 : 0.18,
        );
        g.stroke();
        g.restore();
      }
    }
    if (style === "glossy") {
      // Glanzstreifen
      const H = norm([LIGHT[0], LIGHT[1], LIGHT[2] + 1]);
      const spec = Math.pow(Math.max(0, dot(f.n, H)), 10);
      const [p0, , p2] = [f.pts[0]!, f.pts[1]!, f.pts[2]!];
      const lg = g.createLinearGradient(p0[0], p0[1], p2[0], p2[1]);
      const a = 0.12 + spec * 0.55;
      lg.addColorStop(0.3, "rgba(255,255,255,0)");
      lg.addColorStop(0.42, `rgba(255,255,255,${a})`);
      lg.addColorStop(0.5, `rgba(255,255,255,${a * 0.25})`);
      lg.addColorStop(0.56, `rgba(255,255,255,${a * 0.6})`);
      lg.addColorStop(0.66, "rgba(255,255,255,0)");
      polyPath(g, f.pts);
      g.fillStyle = lg;
      g.fill();
    }
    if (style === "illu") {
      // Lichtbrechung: helle Splitter im Inneren
      g.save();
      polyPath(g, f.pts);
      g.clip();
      const c2 = f.pts.reduce(
        (s, p) => [s[0] + p[0] / f.pts.length, s[1] + p[1] / f.pts.length],
        [0, 0],
      );
      for (let i = 0; i < 3; i++) {
        const ang = rnd() * TAU;
        const rr = width * (0.12 + rnd() * 0.2);
        g.beginPath();
        g.moveTo(c2[0] + Math.cos(ang) * rr, c2[1] + Math.sin(ang) * rr);
        g.lineTo(
          c2[0] + Math.cos(ang + 2.2) * rr * 0.6,
          c2[1] + Math.sin(ang + 2.2) * rr * 0.6,
        );
        g.lineTo(
          c2[0] + Math.cos(ang + 3.5) * rr * 0.9,
          c2[1] + Math.sin(ang + 3.5) * rr * 0.9,
        );
        g.closePath();
        g.fillStyle = withAlpha("#ffffff", 0.08 + rnd() * 0.12);
        g.fill();
      }
      g.restore();
    }
  }

  // Kanten
  for (const f of front) {
    polyPath(g, f.pts);
    if (style === "flat") {
      g.strokeStyle = t.dark
        ? mixColor(o.color, t.bg, 0.55)
        : mixColor(o.color, "#000000", 0.55);
      g.lineWidth = 1.6;
      g.stroke();
    } else if (style === "glossy") {
      g.strokeStyle = withAlpha("#ffffff", 0.55);
      g.lineWidth = 1.3;
      g.stroke();
    } else {
      g.strokeStyle = withAlpha("#ffffff", 0.85);
      g.lineWidth = 1;
      g.stroke();
    }
  }
  // Umriss
  const outline = hull(front.flatMap((f) => f.pts));
  polyPath(g, outline);
  g.strokeStyle =
    style === "illu"
      ? withAlpha(mixColor(o.color, t.text, 0.6), 0.6)
      : withAlpha(
          mixColor(o.color, t.dark ? "#000000" : t.text, 0.65),
          style === "flat" ? 0.9 : 0.55,
        );
  g.lineWidth = style === "flat" ? 2 : 1.2;
  g.stroke();

  if (style !== "flat") {
    // Glitzern an der vordersten oberen Ecke und auf der Deckfläche
    let best = 0;
    for (let i = 1; i < rot.length; i++)
      if (rot[i]![1] + rot[i]![2] > rot[best]![1] + rot[best]![2]) best = i;
    const p = pts[best]!;
    sparkle(g, p[0], p[1], width * 0.06, 0.95);
    if (o.grains) {
      for (let i = 0; i < 5; i++) {
        const f = front[front.length - 1 - (i % front.length)]!;
        const c2 = f.pts.reduce(
          (s, q) => [s[0] + q[0] / f.pts.length, s[1] + q[1] / f.pts.length],
          [0, 0],
        );
        sparkle(
          g,
          c2[0] + (rnd() - 0.5) * width * 0.4,
          c2[1] + (rnd() - 0.5) * width * 0.25,
          2 + rnd() * 3,
          0.8,
        );
      }
    }
  }
  g.restore();
}

/** Heutiger Würfel aus den Simulationen (Schrägbild, drei flache Töne), Nachbau zum Vergleich. */
export function drawIstCube(
  g: CanvasRenderingContext2D,
  t: ChemTheme,
  x: number,
  y: number,
  s: number,
  color: string,
): void {
  const d = s * 0.45;
  const faces: { pts: [number, number][]; shade: number }[] = [
    {
      pts: [
        [x - s / 2, y],
        [x + s / 2, y],
        [x + s / 2, y - s],
        [x - s / 2, y - s],
      ],
      shade: 0,
    },
    {
      pts: [
        [x - s / 2, y - s],
        [x + s / 2, y - s],
        [x + s / 2 + d, y - s - d * 0.7],
        [x - s / 2 + d, y - s - d * 0.7],
      ],
      shade: 0.12,
    },
    {
      pts: [
        [x + s / 2, y],
        [x + s / 2 + d, y - d * 0.7],
        [x + s / 2 + d, y - s - d * 0.7],
        [x + s / 2, y - s],
      ],
      shade: 0.28,
    },
  ];
  g.save();
  for (const f of faces) {
    polyPath(g, f.pts);
    g.fillStyle = withAlpha(color, t.dark ? 0.75 - f.shade : 1 - f.shade);
    g.fill();
    g.strokeStyle = withAlpha(t.text, 0.45);
    g.lineWidth = 1.2;
    g.stroke();
  }
  g.restore();
}

export const SOLIDS = {
  cube: cubeSolid(),
  prism: prismSolid(1.6, 0.62, 0.35),
};

/* ------------------------------------------------------------------ */
/* Auflösen eines Kristalls                                            */
/* ------------------------------------------------------------------ */

interface DissolveIon {
  key: IonKey;
  gx: number;
  gy: number;
  /** Zeitpunkt des Ablösens (s) oder Infinity */
  tOff: number;
  dir: number;
  dist: number;
  phase: number;
}

const dissolveCache = new Map<string, DissolveIon[]>();

/** Reihenfolge des Ablösens: Ecken zuerst, dann Kanten (am wenigsten Nachbarn). */
function dissolvePlan(
  cols: number,
  rows: number,
  count: number,
): DissolveIon[] {
  const key = `${cols}x${rows}x${count}`;
  const hit = dissolveCache.get(key);
  if (hit) return hit;
  const rnd = seededRandom(11);
  const ions: DissolveIon[] = [];
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++)
      ions.push({
        key: (i + j) % 2 === 0 ? "cl" : "na",
        gx: i,
        gy: j,
        tOff: Infinity,
        dir: 0,
        dist: 0,
        phase: rnd() * TAU,
      });
  const present = new Set(ions.map((_, k) => k));
  const at = (i: number, j: number) =>
    ions.findIndex((p) => p.gx === i && p.gy === j);
  for (let step = 0; step < count; step++) {
    let best = -1;
    let bestFree = -1;
    for (const k of present) {
      const p = ions[k]!;
      let free = 0;
      // unten liegt der Kristall auf (kein Wasser)
      for (const [di, dj] of [
        [1, 0],
        [-1, 0],
        [0, -1],
      ] as const) {
        const q = at(p.gx + di, p.gy + dj);
        if (q < 0 || !present.has(q)) free++;
      }
      const score = free * 10 + (rows - p.gy) * 0.5 + rnd();
      if (score > bestFree) ((bestFree = score), (best = k));
    }
    const p = ions[best]!;
    present.delete(best);
    p.tOff = 0.8 + step * 0.55;
    const cxg = (cols - 1) / 2;
    p.dir = Math.atan2(-(rows - p.gy) - 0.6, p.gx - cxg) + (rnd() - 0.5) * 0.8;
    p.dist = 70 + rnd() * 70;
  }
  dissolveCache.set(key, ions);
  return ions;
}

export function drawDissolve(
  style: StyleId,
  g: CanvasRenderingContext2D,
  b: Box,
  time: number,
  look: Look,
): void {
  drawWaterBack(style, g, b, look);
  const cols = 6;
  const rows = 4;
  const count = 14;
  const T = 0.8 + count * 0.55 + 5;
  const tt = time % T;
  const fade = tt > T - 0.8 ? (T - tt) / 0.8 : tt < 0.3 ? tt / 0.3 : 1;
  const rNa = 7.5;
  const rCl = 12;
  const rw = 5;
  const a = (rNa + rCl) * 0.98;
  const x0 = b.x + b.w / 2 - ((cols - 1) * a) / 2;
  const y0 = b.y + b.h - 16 - (rows - 1) * a;
  g.save();
  g.beginPath();
  g.rect(b.x, b.y, b.w, b.h);
  g.clip();
  g.globalAlpha = fade;
  // freie Wassermoleküle
  const rnd = seededRandom(5);
  for (let i = 0; i < 26; i++) {
    const px =
      b.x + 12 + rnd() * (b.w - 24) + Math.sin(time * (0.6 + rnd()) + i) * 6;
    const py =
      b.y +
      12 +
      rnd() * (b.h * 0.62) +
      Math.cos(time * (0.5 + rnd()) + i * 1.7) * 6;
    const ang = time * (rnd() - 0.5) * 2 + i;
    const s = waterSprite(
      style,
      rw * 0.9,
      look,
      style === "illu" ? (i % 3) / 2 : 0,
    );
    const al = g.globalAlpha;
    g.globalAlpha = al * (style === "ist" ? 1 : 0.7);
    blitRotated(g, s, px, py, ang);
    g.globalAlpha = al;
  }
  const ions = dissolvePlan(cols, rows, count);
  // gebundene zuerst, dann abgelöste (liegen vorn)
  const order = [...ions].sort(
    (p, q) => (tt >= p.tOff ? 1 : 0) - (tt >= q.tOff ? 1 : 0),
  );
  for (const p of order) {
    const r = p.key === "na" ? rNa : rCl;
    let x = x0 + p.gx * a;
    let y = y0 + p.gy * a;
    let shell = 0;
    if (tt >= p.tOff) {
      const u = Math.min(1, (tt - p.tOff) / 3.2);
      const e = 1 - Math.pow(1 - u, 3);
      x += Math.cos(p.dir) * p.dist * e + Math.sin(tt * 1.3 + p.phase) * 5 * u;
      y += Math.sin(p.dir) * p.dist * e + Math.cos(tt * 1.1 + p.phase) * 5 * u;
      shell = Math.min(1, u * 1.6);
    } else if (Number.isFinite(p.tOff) && p.tOff - tt < 0.6) {
      // kurz vor dem Ablösen: Zittern
      x += Math.sin(tt * 40 + p.phase) * 1.2;
    }
    if (style === "ist") {
      blit(g, ionSprite(style, p.key, r, look, 0), x, y);
      continue;
    }
    drawHydrated(
      style,
      g,
      x,
      y,
      p.key,
      r,
      rw,
      look,
      tt * 0.3 + p.phase,
      0,
      shell,
      1,
      r >= SMALL_R,
    );
  }
  g.restore();
}

/* ------------------------------------------------------------------ */
/* Leistungstest                                                       */
/* ------------------------------------------------------------------ */

/** 200 Teilchen: 50 hydratisierte Ionen, 90 Ionen ohne Hülle, 60 Wassermoleküle. */
export function benchScene(w: number, h: number): BrownScene {
  return new BrownScene(w, h, 42, [
    { key: "w", n: 60 },
    { key: "na", n: 40, hyd: 0.35 },
    { key: "cl", n: 40, hyd: 0.35 },
    { key: "cu", n: 30, hyd: 0.35 },
    { key: "so4", n: 30, hyd: 0.35 },
  ]);
}
