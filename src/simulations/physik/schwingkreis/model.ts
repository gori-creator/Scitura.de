/**
 * Rechenlogik „Elektromagnetischer Schwingkreis“: Kondensator C, Spule L und
 * Widerstand R in Reihe. Zur Zeit t = 0 ist der Kondensator auf U₀ geladen,
 * es fließt noch kein Strom. Die Ladung q(t) folgt
 *   L · q'' + R · q' + q / C = 0.
 * Dazu die Selbstinduktion beim Ein- und Ausschalten einer Spule.
 */

/** Eigenkreisfrequenz ω₀ = 1/√(LC) in 1/s. */
export function omega0(L: number, C: number): number {
  return 1 / Math.sqrt(L * C);
}

/** Thomson-Gleichung: T = 2π · √(L · C) in s (ungedämpft). */
export function thomsonPeriod(L: number, C: number): number {
  return 2 * Math.PI * Math.sqrt(L * C);
}

/** Abklingkonstante δ = R / (2L) in 1/s. */
export function decay(R: number, L: number): number {
  return R / (2 * L);
}

/** Relative Breite um R_c, die als aperiodischer Grenzfall gilt. */
export const CRITICAL_TOLERANCE = 1e-3;

export type DampingCase = 'none' | 'weak' | 'critical' | 'strong';

/**
 * Art der Dämpfung: ungedämpft, schwach (schwingt), aperiodischer Grenzfall, Kriechfall.
 * Als Grenzfall gilt R auf 0,1 % genau bei R_c = 2·√(L/C): Am Regler ist der Wert nur
 * auf 10 Ω einstellbar, und so nah am Grenzfall ist kein Überschwingen erkennbar.
 */
export function dampingCase(L: number, C: number, R: number): DampingCase {
  if (R <= 0) return 'none';
  const d = decay(R, L);
  const w0 = omega0(L, C);
  if (Math.abs(d - w0) <= CRITICAL_TOLERANCE * w0) return 'critical';
  return d < w0 ? 'weak' : 'strong';
}

/** Gedämpfte Periodendauer T_d = 2π / √(ω₀² − δ²); bei Grenz- und Kriechfall unendlich. */
export function dampedPeriod(L: number, C: number, R: number): number {
  const d = decay(R, L);
  const w0 = omega0(L, C);
  return d < w0 ? (2 * Math.PI) / Math.sqrt(w0 * w0 - d * d) : Infinity;
}

/** Ladung q(t) und Strom i(t) = dq/dt für q(0) = q₀, i(0) = 0. */
export function lcState(L: number, C: number, R: number, q0: number, t: number): { q: number; i: number } {
  const w0 = omega0(L, C);
  const d = decay(R, L);
  if (d < w0 * (1 - 1e-9)) {
    const w = Math.sqrt(w0 * w0 - d * d);
    const e = Math.exp(-d * t);
    const q = q0 * e * (Math.cos(w * t) + (d / w) * Math.sin(w * t));
    const i = -q0 * e * ((w0 * w0) / w) * Math.sin(w * t);
    return { q, i };
  }
  if (d <= w0 * (1 + 1e-9)) {
    const e = Math.exp(-d * t);
    return { q: q0 * e * (1 + d * t), i: -q0 * d * d * t * e };
  }
  const b = Math.sqrt(d * d - w0 * w0);
  const s1 = -d + b;
  const s2 = -d - b;
  const e1 = Math.exp(s1 * t);
  const e2 = Math.exp(s2 * t);
  return { q: (q0 / (s2 - s1)) * (s2 * e1 - s1 * e2), i: ((q0 * s1 * s2) / (s2 - s1)) * (e1 - e2) };
}

/** Energie im Kondensator q²/(2C) und in der Spule L·i²/2 (in J). */
export function energies(L: number, C: number, q: number, i: number): { el: number; mag: number } {
  return { el: (q * q) / (2 * C), mag: 0.5 * L * i * i };
}

/** Federpendel mit derselben Periode: Federhärte D = m · ω₀² (Masse m in kg). */
export function springForSamePeriod(L: number, C: number, m: number): number {
  const w = omega0(L, C);
  return m * w * w;
}

// ───────────────────────── Selbstinduktion ─────────────────────────

/**
 * Zwei gleiche Zweige an der Spannung U₀: Lampe mit Spule (Induktivität L) und
 * Lampe mit Widerstand; jeder Zweig hat den Widerstand R.
 * Einschalten: Im Spulenzweig steigt der Strom mit τ = L/R an, im anderen sofort.
 * Ausschalten: Der Spulenstrom fließt im Kreis durch beide Zweige weiter (2R)
 * und klingt mit τ = L/(2R) ab; die Lampe ohne Spule wird dabei rückwärts durchflossen.
 */
export interface SwitchState {
  /** Strom im Spulenzweig (A) */
  iCoil: number;
  /** Strom im Widerstandszweig (A), positiv in Richtung der Quelle */
  iRes: number;
  /** Spannung an der Spule u_L = L · di/dt (V) */
  uL: number;
}

export function switchOn(U0: number, R: number, L: number, t: number): SwitchState {
  const I0 = U0 / R;
  const tau = L / R;
  const e = Math.exp(-t / tau);
  return { iCoil: I0 * (1 - e), iRes: I0, uL: U0 * e };
}

/** Ausschalten nach vollem Strom I₀ = U₀/R (t ab dem Öffnen des Schalters). */
export function switchOff(U0: number, R: number, L: number, t: number): SwitchState {
  const I0 = U0 / R;
  const tau = L / (2 * R);
  const i = I0 * Math.exp(-t / tau);
  return { iCoil: i, iRes: -i, uL: -2 * R * i };
}

/** Zeitkonstante beim Einschalten τ = L/R in s. */
export function timeConstant(L: number, R: number): number {
  return L / R;
}

/** Energie im Magnetfeld der Spule W = ½ · L · I² in J. */
export function fieldEnergy(L: number, I: number): number {
  return 0.5 * L * I * I;
}

/* ------------------------------------------------------------------ */
/* Radio abstimmen: Resonanz eines Schwingkreises                      */
/* ------------------------------------------------------------------ */

/** Induktivität der Empfangsspule im Radio (H). */
export const RADIO_L = 200e-6;

/** Resonanzfrequenz f₀ = 1 / (2π √(LC)) in Hz. */
export function resonanceFrequency(L: number, C: number): number {
  return 1 / (2 * Math.PI * Math.sqrt(L * C));
}

/**
 * Stromstärke im Reihenschwingkreis relativ zum Maximum, wenn eine Spannung
 * der Frequenz f anliegt: I/I_max = R / √(R² + (ωL − 1/(ωC))²).
 */
export function resonanceResponse(f: number, L: number, C: number, R: number): number {
  const w = 2 * Math.PI * f;
  const X = w * L - 1 / (w * C);
  return R / Math.sqrt(R * R + X * X);
}

/** Kapazität, die für die Frequenz f nötig ist: C = 1 / (4π² f² L). */
export function capacitanceFor(f: number, L: number): number {
  return 1 / (4 * Math.PI * Math.PI * f * f * L);
}

export interface Station {
  id: string;
  /** Frequenz in Hz */
  f: number;
  de: string;
  en: string;
}

/** Ausgedachte Sender auf der Mittelwelle. */
export const STATIONS: readonly Station[] = [
  { id: 'a', f: 600e3, de: 'Nachrichten', en: 'News' },
  { id: 'b', f: 800e3, de: 'Klassik', en: 'Classical' },
  { id: 'c', f: 1000e3, de: 'Pop', en: 'Pop' },
  { id: 'd', f: 1200e3, de: 'Sport', en: 'Sport' },
  { id: 'e', f: 1400e3, de: 'Jazz', en: 'Jazz' },
];

/** Welcher Sender ist am lautesten, und wie stark stören die anderen (Anteil 0…1)? */
export function tuning(C: number, R: number, L = RADIO_L): { best: Station; level: number; crosstalk: number } {
  let best = STATIONS[0]!;
  let level = 0;
  const lv = STATIONS.map((s) => resonanceResponse(s.f, L, C, R));
  lv.forEach((v, i) => {
    if (v > level) {
      level = v;
      best = STATIONS[i]!;
    }
  });
  const others = lv.reduce((sum, v) => sum + v, 0) - level;
  return { best, level, crosstalk: level > 0 ? others / level : 0 };
}

/* ------------------------------------------------------------------ */
/* Rückkopplung (Meißner-Schaltung)                                    */
/* ------------------------------------------------------------------ */

/**
 * Amplitude einer gedämpften Schwingung, der je Periode Energie zugeführt
 * wird: ohne Rückkopplung fällt sie mit e^(−δt), mit Rückkopplung nähert sie
 * sich der Sollamplitude 1 (Verstärker begrenzt).
 */
export function feedbackAmplitude(t: number, delta: number, feedback: boolean, a0 = 1): number {
  if (!feedback) return a0 * Math.exp(-delta * t);
  // logistisches Einschwingen auf 1, Zeitkonstante 1/δ
  const k = delta > 0 ? delta : 0.5;
  return 1 / (1 + (1 / a0 - 1) * Math.exp(-k * t));
}

/* ------------------------------------------------------------------ */
/* Grenzwiderstand, Energieanteile, Abklingen                          */
/* ------------------------------------------------------------------ */

/** Grenzwiderstand des aperiodischen Grenzfalls R_c = 2·√(L/C). */
export function criticalResistance(L: number, C: number): number {
  return 2 * Math.sqrt(L / C);
}

/** Größter Strom im ungedämpften Kreis aus ½·C·U₀² = ½·L·I² (A). */
export function maxCurrent(L: number, C: number, U0: number): number {
  return U0 * Math.sqrt(C / L);
}

export interface EnergySplit {
  /** alle Werte in mJ, schon gerundet: el + mag + heat = total */
  total: number;
  el: number;
  mag: number;
  heat: number;
  decimals: number;
}

/**
 * Energieanteile zur Zeit t in mJ, so gerundet, dass die angezeigte Summe
 * aufgeht: Der Rest nach dem Runden fällt in den Spulenanteil (ungedämpft ist
 * die Wärme damit genau null).
 */
export function energySplit(L: number, C: number, R: number, U0: number, t: number): EnergySplit {
  const q0 = C * U0;
  const s = lcState(L, C, R, q0, t);
  const e = energies(L, C, s.q, s.i);
  const E0 = 1000 * energies(L, C, q0, 0).el;
  const decimals = E0 < 1 ? 3 : E0 < 10 ? 2 : 1;
  const k = 10 ** decimals;
  const total = Math.round(E0 * k);
  const el = Math.min(total, Math.round(1000 * e.el * k));
  const heat = R > 0 ? Math.min(total - el, Math.max(0, Math.round((E0 - 1000 * (e.el + e.mag)) * k))) : 0;
  return { total: total / k, el: el / k, mag: (total - el - heat) / k, heat: heat / k, decimals };
}

/** Kleinste Stelle in [a, b], an der die fallende Funktion f den Wert y erreicht. */
function bisect(f: (t: number) => number, a: number, b: number, y: number): number {
  for (let i = 0; i < 80; i++) {
    const m = (a + b) / 2;
    if (f(m) > y) a = m;
    else b = m;
  }
  return (a + b) / 2;
}

/**
 * Zeit, nach der die Ladung dauerhaft unter dem Anteil `frac` von q₀ bleibt (s);
 * ohne Widerstand unendlich. Beim Schwingfall liegt sie hinter dem letzten
 * Scheitel, der noch über `frac` liegt.
 */
export function settleTime(L: number, C: number, R: number, frac = 0.05): number {
  if (R <= 0) return Infinity;
  const rel = (t: number) => Math.abs(lcState(L, C, R, 1, t).q);
  const d = decay(R, L);
  const w0 = omega0(L, C);
  if (d < w0 * (1 - 1e-9)) {
    const wd = Math.sqrt(w0 * w0 - d * d);
    const half = Math.PI / wd;
    const k = Math.floor(Math.log(1 / frac) / (d * half));
    // Nach dem Scheitel k fällt |q| bis zum nächsten Nulldurchgang
    const zero = (Math.PI - Math.atan2(wd, d)) / wd;
    return bisect(rel, k * half, k * half + zero, frac);
  }
  let b = 1 / w0;
  while (rel(b) > frac) b *= 2;
  return bisect(rel, 0, b, frac);
}

/** Überschwingen beim ersten Gegenausschlag als Anteil von q₀ (0, wenn nichts schwingt). */
export function overshoot(L: number, C: number, R: number): number {
  const d = decay(R, L);
  const w0 = omega0(L, C);
  return d < w0 ? Math.exp((-Math.PI * d) / Math.sqrt(w0 * w0 - d * d)) : 0;
}

/* ------------------------------------------------------------------ */
/* Federpendel zum Vergleich                                           */
/* ------------------------------------------------------------------ */

/** Masse des Vergleichspendels (kg). */
export const PENDULUM_MASS = 0.5;
/** Auslenkung in cm je Volt Ladespannung (frei gewählter Maßstab). */
export const CM_PER_VOLT = 0.5;

export interface PendulumState {
  /** Federhärte D = m·ω₀² in N/m */
  stiffness: number;
  /** Reibungskonstante k = m·R/L in kg/s (gleiches δ = k/(2m)) */
  friction: number;
  /** Auslenkung in cm */
  s: number;
  /** Geschwindigkeit in cm/s */
  v: number;
  /** Anfangsauslenkung in cm */
  s0: number;
}

/** Federpendel, das dieselbe Gleichung erfüllt wie der Schwingkreis. */
export function pendulumState(L: number, C: number, R: number, U0: number, t: number): PendulumState {
  const s0 = U0 * CM_PER_VOLT;
  const state = lcState(L, C, R, 1, t);
  return { stiffness: springForSamePeriod(L, C, PENDULUM_MASS), friction: (PENDULUM_MASS * R) / L, s: s0 * state.q, v: s0 * state.i, s0 };
}

/* ------------------------------------------------------------------ */
/* Güte und Bandbreite                                                 */
/* ------------------------------------------------------------------ */

/** Güte eines Reihenschwingkreises Q = √(L/C) / R (auch Spannungsüberhöhung am Kondensator). */
export function quality(L: number, C: number, R: number): number {
  return Math.sqrt(L / C) / R;
}

/** Breite der Resonanzkurve zwischen den Stellen mit I = I_max/√2: Δf = R / (2πL) in Hz. */
export function bandwidth(L: number, R: number): number {
  return R / (2 * Math.PI * L);
}

/* ------------------------------------------------------------------ */
/* Energiebilanz der Rückkopplung                                      */
/* ------------------------------------------------------------------ */

/** Kleinster Zuwachs je Periode im vereinfachten Verlauf mit Verstärker. */
export const FEEDBACK_MIN_RATE = 0.05;
/** Anfangsamplitude mit Verstärker (Anteil der Endamplitude). */
export const FEEDBACK_START = 0.15;

export interface FeedbackBalance {
  /** Amplitude als Anteil der Ladeamplitude */
  amplitude: number;
  /** Verlust in der nächsten Periode in Prozent der vollen Schwingungsenergie */
  lost: number;
  /** Nachlieferung des Verstärkers in denselben Prozent */
  supplied: number;
}

/**
 * Energiebilanz für die Periode ab x (Zeit in Perioden), delta = δ·T₀.
 * Mit Verstärker gilt: Nachlieferung = Verlust + Zuwachs der Schwingungsenergie.
 */
export function feedbackBalance(x: number, delta: number, feedback: boolean): FeedbackBalance {
  const rate = Math.max(delta, FEEDBACK_MIN_RATE);
  const amp = (y: number) => (feedback ? feedbackAmplitude(y, rate, true, FEEDBACK_START) : Math.exp(-delta * y));
  const a = amp(x);
  const lost = 100 * a * a * (1 - Math.exp(-2 * delta));
  const supplied = feedback ? 100 * (amp(x + 1) ** 2 - a * a) + lost : 0;
  return { amplitude: a, lost, supplied };
}
