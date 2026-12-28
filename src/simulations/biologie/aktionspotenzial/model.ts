/**
 * Nervenzelle. Ruhepotenzial nach Nernst und Goldman (Säugerzelle, 37 °C),
 * Aktionspotenzial nach Hodgkin und Huxley (1952; Riesenaxon des Tintenfischs,
 * Tempofaktor 3 für etwa 16 °C). Spannung in mV, Zeit in ms, Reiz in µA/cm².
 */

/* ---------- Ruhepotenzial ---------- */

/** RT/F bei 37 °C in mV */
export const RT_F = (8.314462618 * 310.15 * 1000) / 96485.33212;
export const REST = { kA: 5, kI: 140, naA: 145, naI: 12, clA: 110, clI: 10, pna: 0.04, pcl: 0.45 } as const;

/** Nernst-Spannung für einfach positive Ionen */
export const nernst = (out: number, inn: number): number => RT_F * Math.log(out / inn);

export interface Conc {
  kA: number;
  naA: number;
  /** Durchlässigkeit für Na⁺ im Vergleich zu K⁺ (K⁺ = 1) */
  pna: number;
}
export const goldman = (c: Conc): number =>
  RT_F * Math.log((c.kA + c.pna * c.naA + REST.pcl * REST.clI) / (REST.kI + c.pna * REST.naI + REST.pcl * REST.clA));

/* ---------- Aktionspotenzial ---------- */

export const HH = { gNa: 120, gK: 36, gL: 0.3, eNa: 50, eK: -77, eL: -54.4, rest: -65, q: 3 } as const;
/** Zeitschritt der Rechnung */
export const DT = 0.01;

export interface Sample {
  V: number;
  /** Aktivierung und Inaktivierung der Na⁺-Kanäle, Aktivierung der K⁺-Kanäle, je 0…1 */
  m: number;
  h: number;
  n: number;
  /** Ströme in µA/cm² (negativ = einwärts) */
  iNa: number;
  iK: number;
  /** seit Beginn geflossene Ionen in pmol/cm², ohne den Fluss in Ruhe */
  na: number;
  k: number;
}

const slope = (x: number, y: number): number => (Math.abs(x / y) < 1e-6 ? y * (1 - x / y / 2) : x / (Math.exp(x / y) - 1));
function rates(V: number) {
  const u = V + 65;
  return {
    an: 0.01 * slope(10 - u, 10),
    bn: 0.125 * Math.exp(-u / 80),
    am: 0.1 * slope(25 - u, 10),
    bm: 4 * Math.exp(-u / 18),
    ah: 0.07 * Math.exp(-u / 20),
    bh: 1 / (Math.exp((30 - u) / 10) + 1),
  };
}

/** Rechnet von 0 bis `T` ms mit dem Reizstrom `stim(t)` */
export function simulate(stim: (t: number) => number, T: number): Sample[] {
  let V: number = HH.rest;
  let r = rates(V);
  let m = r.am / (r.am + r.bm);
  let h = r.ah / (r.ah + r.bh);
  let n = r.an / (r.an + r.bn);
  let na = 0;
  let k = 0;
  const na0 = HH.gNa * m ** 3 * h * (V - HH.eNa);
  const k0 = HH.gK * n ** 4 * (V - HH.eK);
  const out: Sample[] = [];
  const steps = Math.round(T / DT);
  for (let i = 0; i <= steps; i++) {
    const iNa = HH.gNa * m ** 3 * h * (V - HH.eNa);
    const iK = HH.gK * n ** 4 * (V - HH.eK);
    out.push({ V, m, h, n, iNa, iK, na, k });
    // µA/cm² · ms = nC/cm²; durch die Faraday-Konstante: 1 nC = 0,010364 pmol
    na += Math.max(0, na0 - iNa) * DT * 0.010364;
    k += Math.max(0, iK - k0) * DT * 0.010364;
    r = rates(V);
    V += DT * (stim(i * DT) - iNa - iK - HH.gL * (V - HH.eL));
    m += DT * HH.q * (r.am * (1 - m) - r.bm * m);
    h += DT * HH.q * (r.ah * (1 - h) - r.bh * h);
    n += DT * HH.q * (r.an * (1 - n) - r.bn * n);
  }
  return out;
}

/** Beginn und Dauer eines kurzen Reizes */
export const START = 1;
export const PULSE = 0.5;
const pulse = (t: number, at: number, I: number): number => (t >= at - 1e-9 && t < at + PULSE - 1e-9 ? I : 0);

const memo = new Map<string, Sample[]>();
function cached(key: string, make: () => Sample[]): Sample[] {
  let r = memo.get(key);
  if (!r) {
    if (memo.size > 160) memo.clear();
    r = make();
    memo.set(key, r);
  }
  return r;
}

/** Ein Reiz bei 1 ms */
export const T_AP = 9;
export const single = (I: number): Sample[] => cached(`s${I}`, () => simulate((t) => pulse(t, START, I), T_AP));
/** Zwei Reize: der erste mit 40, der zweite `gap` ms später */
export const FIRST = 40;
export const T_PAIR = 20;
export const pair = (gap: number, I2: number): Sample[] => cached(`p${gap}|${I2}`, () => simulate((t) => pulse(t, START, FIRST) + pulse(t, START + gap, I2), T_PAIR));
/** Dauerreiz */
export const T_TRAIN = 60;
export const train = (I: number): Sample[] => cached(`t${I}`, () => simulate((t) => (t >= 2 ? I : 0), T_TRAIN));

export const at = (s: readonly Sample[], t: number): Sample => s[Math.max(0, Math.min(s.length - 1, Math.round(t / DT)))]!;
export const peak = (s: readonly Sample[], from = 0): number => s.reduce((a, x, i) => (i * DT >= from ? Math.max(a, x.V) : a), -Infinity);
/** Ein Aktionspotenzial erkennt man daran, dass die Spannung über 0 mV steigt. */
export const fires = (s: readonly Sample[], from = 0): boolean => peak(s, from) > 0;
/** Antwort auf den zweiten Reiz */
export const secondFires = (gap: number, I2: number): boolean => {
  const s = pair(gap, I2);
  // die Spitze des ersten Aktionspotenzials muss vorbei sein
  const from = Math.round((START + gap) / DT);
  let low = false;
  for (let i = Math.round((START + 0.6) / DT); i < s.length; i++) {
    if (s[i]!.V < -40) low = true;
    if (low && i >= from && s[i]!.V > 0) return true;
  }
  return false;
};

/** Zeitpunkte der Spitzen */
export function spikes(s: readonly Sample[]): number[] {
  const out: number[] = [];
  for (let i = 1; i < s.length - 1; i++) if (s[i]!.V > 0 && s[i]!.V > s[i - 1]!.V && s[i]!.V >= s[i + 1]!.V) out.push(i * DT);
  return out;
}
/** Häufigkeit in Hz; 0, wenn höchstens ein Aktionspotenzial entsteht */
export function frequency(I: number): number {
  const p = spikes(train(I));
  return p.length < 3 ? 0 : (1000 * (p.length - 1)) / (p[p.length - 1]! - p[0]!);
}

/** kleinster zweiter Reiz, der nach `gap` ms noch wirkt; null, wenn auch `max` nicht reicht */
export function needed(gap: number, max = 120): number | null {
  const ok = (I: number) => {
    const s = simulate((t) => pulse(t, START, FIRST) + pulse(t, START + gap, I), START + gap + 3);
    let low = false;
    for (let i = Math.round((START + 0.6) / DT); i < s.length; i++) {
      if (s[i]!.V < -40) low = true;
      if (low && i * DT >= START + gap && s[i]!.V > 0) return true;
    }
    return false;
  };
  if (!ok(max)) return null;
  let lo = 0;
  let hi = max;
  while (hi - lo > 0.6) {
    const mid = (lo + hi) / 2;
    if (ok(mid)) hi = mid;
    else lo = mid;
  }
  return hi;
}

/* ---------- Phasen ---------- */

export type PhaseId = 'ruhe' | 'reiz' | 'auf' | 'ab' | 'nach';
export const PHASES: readonly PhaseId[] = ['ruhe', 'reiz', 'auf', 'ab', 'nach'];

/** Beginn jeder Phase in ms; ohne Aktionspotenzial null */
export function phases(s: readonly Sample[]): Record<PhaseId, number> | null {
  if (!fires(s)) return null;
  const i0 = Math.round(START / DT);
  let top = 0;
  s.forEach((x, i) => {
    if (x.V > s[top]!.V) top = i;
  });
  // Aufstrich ab der Schwelle; hier vereinfacht: ab −50 mV
  let up = i0;
  while (up < top && s[up]!.V < -50) up++;
  let back = top;
  while (back < s.length - 1 && s[back]!.V > HH.rest) back++;
  return { ruhe: 0, reiz: START, auf: up * DT, ab: top * DT, nach: back * DT };
}

export function phaseAt(s: readonly Sample[], t: number): PhaseId {
  const p = phases(s);
  if (!p) return t < START || t > START + 3 ? 'ruhe' : 'reiz';
  if (t >= p.nach && at(s, t).V > HH.rest - 1.5) return 'ruhe';
  let cur: PhaseId = 'ruhe';
  for (const k of PHASES) if (t >= p[k]) cur = k;
  return cur;
}

/** Zustand der spannungsgesteuerten Na⁺-Kanäle: geschlossen, offen, inaktiviert */
export type NaGate = 'zu' | 'offen' | 'inaktiv';
export const naGate = (x: Sample): NaGate => (x.h > 0.15 && x.m ** 3 * x.h > 0.015 ? 'offen' : x.h < 0.35 ? 'inaktiv' : 'zu');
/** K⁺-Kanäle offen? */
export const kOpen = (x: Sample): boolean => x.n ** 4 > 0.05;

/** Durchmesser des Beispiel-Axons in µm für den Anteil der geflossenen Ionen */
export const AXON_D = 10;
/** Anteil des Ionenvorrats im Axon, der durch die Membran geht: `pmol`/cm² bei `mmol` mmol/L innen */
export function share(pmol: number, mmol: number, d = AXON_D): number {
  // Volumen je Membranfläche: d/4, in cm; mmol/L = µmol/cm³
  const stock = mmol * 1e6 * ((d * 1e-4) / 4);
  return pmol / stock;
}

/* ---------- Erregungsleitung ---------- */

/** Geschwindigkeit in m/s (Richtwerte): mit Myelin etwa 6 · d, ohne etwa √d, d in µm */
export const speed = (d: number, myelin: boolean): number => (myelin ? 6 * d : Math.sqrt(d));
/** Zeit in ms für `m` Meter */
export const travel = (m: number, v: number): number => (1000 * m) / v;
