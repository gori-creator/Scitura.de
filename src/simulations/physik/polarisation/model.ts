/**
 * Wellenoptik: Polarisationsfilter (Gesetz von Malus) und Brechung im
 * Wellenmodell (Huygens-Prinzip, Brechungsgesetz, Totalreflexion).
 */

const DEG = Math.PI / 180;

/** Gesetz von Malus: Anteil, der ein Filter passiert, wenn das Licht um Δθ (in °) gedreht dazu schwingt. */
export function malus(deltaDeg: number): number {
  const c = Math.cos(deltaDeg * DEG);
  return c * c;
}

/**
 * Intensität hinter einer Kette von Polarisationsfiltern (Winkel in °),
 * bezogen auf unpolarisiertes Licht: Das erste Filter lässt die Hälfte durch,
 * jedes weitere den Anteil cos²(θᵢ − θᵢ₋₁).
 */
export function chain(angles: readonly number[]): number {
  if (angles.length === 0) return 1;
  let I = 0.5;
  for (let i = 1; i < angles.length; i++) I *= malus(angles[i]! - angles[i - 1]!);
  return I;
}

/**
 * Amplitude hinter einem idealen Filter, bezogen auf die Amplitude davor:
 * |cos Δθ|. Die Intensität ist das Quadrat davon (Gesetz von Malus).
 */
export function amplitudeFactor(deltaDeg: number): number {
  return Math.abs(Math.cos(deltaDeg * DEG));
}

/** Drehwinkel (0…90°), bei dem der Anteil `share` der polarisierten Intensität durchkommt. */
export function angleForShare(share: number): number {
  return Math.acos(Math.sqrt(Math.max(0, Math.min(1, share)))) / DEG;
}

/**
 * Folienfilter: `k1` ist der durchgelassene Anteil der Intensität für die
 * Schwingung in Durchlassrichtung, `k2` für die Schwingung quer dazu.
 */
export interface Filter {
  k1: number;
  k2: number;
}
/** Ideales Filter: alles in Durchlassrichtung, nichts quer dazu. */
export const IDEAL: Filter = { k1: 1, k2: 0 };
/** Reale Folie, Beispielwerte zum Vergleich (Richtwerte, keine Herstellerangaben). */
export const REAL: Filter = { k1: 0.8, k2: 0.002 };

/**
 * Intensität nach jedem Filter einer Kette, bezogen auf unpolarisiertes Licht.
 * Gerechnet mit der Kohärenzmatrix J (unpolarisiert: halbe Einheitsmatrix):
 * J' = M·J·M mit M = Dreh(θ)·diag(√k1, √k2)·Dreh(−θ); Intensität = Spur(J).
 */
export function stages(angles: readonly number[], f: Filter = IDEAL): number[] {
  let a = 0.5;
  let b = 0;
  let d = 0.5;
  const t1 = Math.sqrt(f.k1);
  const t2 = Math.sqrt(f.k2);
  return angles.map((deg) => {
    const c = Math.cos(deg * DEG);
    const s = Math.sin(deg * DEG);
    const m11 = t1 * c * c + t2 * s * s;
    const m12 = (t1 - t2) * c * s;
    const m22 = t1 * s * s + t2 * c * c;
    const p11 = m11 * a + m12 * b;
    const p12 = m11 * b + m12 * d;
    const p21 = m12 * a + m22 * b;
    const p22 = m12 * b + m22 * d;
    a = p11 * m11 + p12 * m12;
    b = p11 * m12 + p12 * m22;
    d = p21 * m12 + p22 * m22;
    return a + d;
  });
}

/* ------------------------------------------------------------------ */
/* Seil- und Schallwelle am Spalt                                      */
/* ------------------------------------------------------------------ */

/** Anteil der Intensität, der durch den Spalt kommt. */
export function slitPass(wave: 'quer' | 'unpol' | 'laengs', angleDeg: number): number {
  if (wave === 'laengs') return 1;
  return wave === 'unpol' ? 0.5 : malus(angleDeg);
}

/** Brechungswinkel in ° für Einfallswinkel α (in °) und n = c₁/c₂; `null` bei Totalreflexion. */
export function refractionAngle(alphaDeg: number, n: number): number | null {
  const s = Math.sin(alphaDeg * DEG) / n;
  if (s > 1) return null;
  return Math.asin(s) / DEG;
}

/** Grenzwinkel der Totalreflexion in ° (nur für n = c₁/c₂ < 1, sonst `null`). */
export function criticalAngle(n: number): number | null {
  return n < 1 ? Math.asin(n) / DEG : null;
}

/** Wellenlänge im zweiten Stoff, bezogen auf λ₁: λ₂/λ₁ = c₂/c₁ = 1/n. */
export function wavelengthRatio(n: number): number {
  return 1 / n;
}

/* ------------------------------------------------------------------ */
/* Polarisation durch Reflexion (Fresnel, Brewster)                    */
/* ------------------------------------------------------------------ */

/**
 * Reflexionsgrade für senkrecht (s) und parallel (p) zur Einfallsebene
 * schwingendes Licht beim Übergang von Luft in einen Stoff mit Brechzahl n.
 */
export function fresnel(alphaDeg: number, n: number): { rs: number; rp: number } {
  const a = alphaDeg * DEG;
  const sb = Math.sin(a) / n;
  if (sb >= 1) return { rs: 1, rp: 1 };
  const b = Math.asin(sb);
  const ca = Math.cos(a);
  const cb = Math.cos(b);
  const rs = (ca - n * cb) / (ca + n * cb);
  const rp = (n * ca - cb) / (n * ca + cb);
  return { rs: rs * rs, rp: rp * rp };
}

/** Brewster-Winkel in °: tan θ_B = n. Dort wird nur s-polarisiertes Licht reflektiert. */
export function brewster(n: number): number {
  return Math.atan(n) / DEG;
}

/**
 * Anteil des reflektierten (unpolarisierten) Lichts, der eine Polarisations-
 * Sonnenbrille mit senkrechter Durchlassrichtung passiert, bezogen auf das
 * reflektierte Licht ohne Brille: Nur der p-Anteil kommt durch.
 */
export function glareThroughSunglasses(alphaDeg: number, n: number): number {
  const { rs, rp } = fresnel(alphaDeg, n);
  return rs + rp === 0 ? 0 : rp / (rs + rp);
}

/** Polarisationsgrad des gespiegelten Lichts: (R_s − R_p)/(R_s + R_p). */
export function reflectedDegree(alphaDeg: number, n: number): number {
  const { rs, rp } = fresnel(alphaDeg, n);
  return rs + rp === 0 ? 0 : (rs - rp) / (rs + rp);
}

/** Durchlass einer neutralen grauen Tönung (gleich für jede Schwingungsrichtung). */
export const GREY = 0.5;

export type Glasses = 'none' | 'grau' | 'pol';

/**
 * Was von zwei Lichtsorten durch die Brille kommt, jeweils bezogen auf „ohne Brille“:
 * die Blendung (Spiegelung, s und p verschieden stark) und das übrige, als
 * unpolarisiert angenommene Licht (Modellannahme, z. B. vom Grund des Sees).
 */
export function glasses(kind: Glasses, alphaDeg: number, n: number): { glare: number; rest: number } {
  if (kind === 'none') return { glare: 1, rest: 1 };
  if (kind === 'grau') return { glare: GREY, rest: GREY };
  return { glare: glareThroughSunglasses(alphaDeg, n), rest: 0.5 };
}

/* ------------------------------------------------------------------ */
/* Flüssigkristall-Anzeige (LCD)                                       */
/* ------------------------------------------------------------------ */

/**
 * Helligkeit eines LCD-Bildpunkts (bezogen auf unpolarisiertes Licht) zwischen
 * gekreuzten Filtern: Ohne Spannung dreht der Flüssigkristall die Schwingungs-
 * richtung um 90° (hell), mit voller Spannung gar nicht (dunkel).
 * `u` ist die Spannung als Anteil 0…1.
 */
export function lcdBrightness(u: number): number {
  const twist = 90 * (1 - Math.max(0, Math.min(1, u)));
  // nach dem ersten Filter 0,5; Schwingungsrichtung um „twist“ gedreht; Analysator bei 90°
  return 0.5 * malus(90 - twist);
}

/** Drehung der Schwingungsrichtung im Flüssigkristall in ° (vereinfacht linear mit der Spannung). */
export function lcdTwist(u: number): number {
  return 90 * (1 - Math.max(0, Math.min(1, u)));
}

/** Segmente einer Sieben-Segment-Anzeige je Ziffer (a b c d e f g). */
export const SEGMENTS: Record<number, string> = {
  0: 'abcdef',
  1: 'bc',
  2: 'abdeg',
  3: 'abcdg',
  4: 'bcfg',
  5: 'acdfg',
  6: 'acdefg',
  7: 'abc',
  8: 'abcdefg',
  9: 'abcdfg',
};

/** Größter Polarisationsgrad des blauen Himmels (Dunst und Mehrfachstreuung verhindern 100 %; Richtwert). */
export const SKY_PMAX = 0.75;

/**
 * Polarisationsgrad des Himmelslichts im Winkel θ zur Sonne (Rayleigh-Streuung,
 * auf SKY_PMAX begrenzt): am größten bei 90°, null zur Sonne hin und genau gegenüber.
 */
export function skyPolarization(thetaDeg: number): number {
  const c = Math.cos(thetaDeg * DEG);
  return (SKY_PMAX * (1 - c * c)) / (1 + c * c);
}

/**
 * Anteil des Himmelslichts hinter einem idealen Polfilter. phiDeg ist der Winkel
 * zwischen Durchlassrichtung und Schwingungsrichtung des Himmelslichts.
 */
export function skyThroughFilter(P: number, phiDeg: number): number {
  return 0.5 * (1 + P * Math.cos(2 * phiDeg * DEG));
}

/**
 * 3D-Kino mit linear polarisierten Bildern: Anteil des eigenen Bildes und des
 * „falschen“ Bildes (Geisterbild), wenn der Kopf um tiltDeg geneigt ist.
 */
export function cinemaEye(tiltDeg: number): { own: number; ghost: number } {
  const own = Math.cos(tiltDeg * DEG) ** 2;
  return { own, ghost: 1 - own };
}
