/**
 * Herz und Kreislauf: vereinfachtes Kammermodell der linken Herzhälfte. Kammer und
 * Vorhof sind Behälter mit zeitlich wechselnder Steifigkeit, die Aorta ein dehnbarer
 * Speicher (Windkessel). Die Klappen öffnen und schließen allein durch den
 * Druckunterschied. Parameter so gewählt, dass die Richtwerte 120 mL, 70 mL und
 * 80 bis 120 mmHg herauskommen. Druck in mmHg, Volumen in mL, Zeit in s.
 */

/** Ruhe: 75 Schläge/min */
export const CYCLE = 0.8;
const STEPS = 1600;
const DT = CYCLE / STEPS;

const P = { as: 0.06, d: 0.13, s: 0.466, r: 0.3849, n: 1.063, m: 28.39, amin: 0.06759, amax: 0.168, k0: 0.836, k1: 0.01527, emax: 2.65, v0: 4.548, rm: 0.0232, ro: 0.03554, pv: 10, ri: 0.03874, rs: 1.16, c: 1.11, nm: 2.466 };

export type Phase = 'anspannung' | 'austreibung' | 'entspannung' | 'fuellung';
export const PHASES: readonly Phase[] = ['anspannung', 'austreibung', 'entspannung', 'fuellung'];

export interface HeartState {
  /** Druck in linker Kammer, linkem Vorhof und Aorta */
  pV: number;
  pA: number;
  pAo: number;
  /** Volumen der linken Kammer und (gerundet) des Vorhofs */
  vol: number;
  volA: number;
  /** Segelklappe (Vorhof–Kammer) und Taschenklappe (Kammer–Arterie) offen? */
  mitral: boolean;
  aortic: boolean;
  phase: Phase;
  /** schon eingeströmter / ausgeworfener Anteil dieses Schlags, 0…1 */
  filled: number;
  ejected: number;
  /** Muskelspannung der Kammer und des Vorhofs, 0…1 */
  tension: number;
  tensionA: number;
}

function simulate(): HeartState[] {
  let vol = 110;
  let volA = 85;
  let pAo = 85;
  let rows: HeartState[] = [];
  for (let beat = 0; beat < 12; beat++) {
    rows = [];
    for (let i = 0; i < STEPS; i++) {
      const t = i * DT;
      const tv = (t - P.d + CYCLE) % CYCLE;
      const tensionA = t < 2 * P.as ? (1 - Math.cos((Math.PI * t) / P.as)) / 2 : 0;
      const y = Math.pow(tv / P.s, P.n);
      const tension = tv > 0.6 ? 0 : (P.nm * (y / (1 + y))) / (1 + Math.pow(tv / P.r, P.m));
      const pA = (P.amin + (P.amax - P.amin) * tensionA) * (volA - 5);
      const pV = (1 - tension) * P.k0 * (Math.exp(P.k1 * vol) - 1) + tension * P.emax * (vol - P.v0);
      const qIn = pA > pV ? (pA - pV) / P.rm : 0;
      const qOut = pV > pAo ? (pV - pAo) / P.ro : 0;
      rows.push({ pV, pA, pAo, vol, volA, mitral: qIn > 0, aortic: qOut > 0, phase: 'fuellung', filled: 0, ejected: 0, tension, tensionA });
      vol += DT * (qIn - qOut);
      volA += DT * ((P.pv - pA) / P.ri - qIn);
      pAo += (DT * (qOut - pAo / P.rs)) / P.c;
    }
  }
  // Zeitnullpunkt: die Segelklappe schließt gerade, die Anspannung beginnt
  const n = rows.length;
  const start = rows.findIndex((x, i) => !x.mitral && rows[(i + n - 1) % n]!.mitral);
  rows = rows.map((_, i) => ({ ...rows[(i + start) % n]! }));
  const inSum = rows.reduce((s, x) => s + (x.mitral ? x.pA - x.pV : 0), 0);
  const outSum = rows.reduce((s, x) => s + (x.aortic ? x.pV - x.pAo : 0), 0);
  let a = 0;
  let b = 0;
  let opened = false;
  for (const x of rows) {
    if (x.mitral) a += (x.pA - x.pV) / inSum;
    if (x.aortic) {
      b += (x.pV - x.pAo) / outSum;
      opened = true;
    }
    x.filled = a;
    x.ejected = b;
    x.phase = x.mitral ? 'fuellung' : x.aortic ? 'austreibung' : opened ? 'entspannung' : 'anspannung';
  }
  return rows;
}

let table: HeartState[] | null = null;
export const cycleTable = (): HeartState[] => (table ??= simulate());

/** Zustand beim Anteil x (0…1) des Herzzyklus */
export function heartAt(x: number): HeartState {
  const t = cycleTable();
  return t[Math.min(t.length - 1, Math.floor((((x % 1) + 1) % 1) * t.length))]!;
}

/** Beginn der vier Phasen als Anteil des Zyklus */
export function phaseStarts(): Record<Phase, number> {
  const t = cycleTable();
  const at = (p: Phase) => t.findIndex((x) => x.phase === p) / t.length;
  return { anspannung: 0, austreibung: at('austreibung'), entspannung: at('entspannung'), fuellung: at('fuellung') };
}

export const endDiastolic = (): number => Math.max(...cycleTable().map((x) => x.vol));
export const endSystolic = (): number => Math.min(...cycleTable().map((x) => x.vol));

/** 1. Herzton: Segelklappen schließen; 2. Herzton: Taschenklappen schließen. Stärke 0…1 kurz danach. */
export function heartSound(x: number): { nr: 1 | 2; strength: number } | null {
  const len = 0.09;
  const s = phaseStarts();
  const u = ((x % 1) + 1) % 1;
  if (u < len) return { nr: 1, strength: 1 - u / len };
  const d = u - s.entspannung;
  return d >= 0 && d < len ? { nr: 2, strength: 1 - d / len } : null;
}

/* ---------- Zwei Kreisläufe ---------- */

export type StationId = 'rv' | 'rk' | 'la' | 'lk' | 'lv' | 'lvh' | 'lka' | 'ao' | 'kk' | 've';
export interface Station {
  id: StationId;
  /** Bereich auf dem Weg, 0…1 */
  from: number;
  to: number;
  /** Lungen- oder Körperkreislauf oder Herz */
  part: 'herz' | 'lunge' | 'koerper';
}
export const STATIONS: readonly Station[] = [
  { id: 'rv', from: 0, to: 0.07, part: 'herz' },
  { id: 'rk', from: 0.07, to: 0.15, part: 'herz' },
  { id: 'la', from: 0.15, to: 0.25, part: 'lunge' },
  { id: 'lk', from: 0.25, to: 0.37, part: 'lunge' },
  { id: 'lv', from: 0.37, to: 0.46, part: 'lunge' },
  { id: 'lvh', from: 0.46, to: 0.53, part: 'herz' },
  { id: 'lka', from: 0.53, to: 0.61, part: 'herz' },
  { id: 'ao', from: 0.61, to: 0.73, part: 'koerper' },
  { id: 'kk', from: 0.73, to: 0.87, part: 'koerper' },
  { id: 've', from: 0.87, to: 1, part: 'koerper' },
];
export const stationAt = (x: number): Station => STATIONS.find((s) => x < s.to) ?? STATIONS[STATIONS.length - 1]!;

/** Sauerstoffsättigung des Hämoglobins (Richtwerte in Ruhe): 75 % und 98 % */
export const SAT = { arm: 75, reich: 98 } as const;
export function saturation(x: number): number {
  const l = STATIONS.find((s) => s.id === 'lk')!;
  const k = STATIONS.find((s) => s.id === 'kk')!;
  const f = (s: Station) => Math.max(0, Math.min(1, (x - s.from) / (s.to - s.from)));
  return SAT.arm + (SAT.reich - SAT.arm) * (f(l) - f(k));
}

/* ---------- Gefäße ---------- */

export type VesselId = 'arterie' | 'vene' | 'kapillare';
/** Abschnitte des Körperkreislaufs mit mittlerem Druck, Schwankung und Geschwindigkeit (Richtwerte) */
export interface Section {
  id: 'aorta' | 'arterien' | 'arteriolen' | 'kapillaren' | 'venen' | 'hohlvenen';
  p: readonly [number, number];
  /** mittlere Geschwindigkeit in cm/s */
  v: number;
  /** gesamter Querschnitt aller Gefäße dieser Art in cm² */
  area: number;
}
export const SECTIONS: readonly Section[] = [
  { id: 'aorta', p: [80, 120], v: 20, area: 4 },
  { id: 'arterien', p: [75, 118], v: 4, area: 20 },
  { id: 'arteriolen', p: [40, 60], v: 2, area: 40 },
  { id: 'kapillaren', p: [15, 35], v: 0.03, area: 2500 },
  { id: 'venen', p: [5, 12], v: 1, area: 80 },
  { id: 'hohlvenen', p: [0, 5], v: 10, area: 8 },
];

/* ---------- Belastung ---------- */

export type OrganId = 'muskeln' | 'gehirn' | 'herz' | 'nieren' | 'verdauung' | 'haut' | 'rest';
export const ORGANS: readonly OrganId[] = ['muskeln', 'gehirn', 'herz', 'nieren', 'verdauung', 'haut', 'rest'];
/** Durchblutung in L/min in Ruhe und bei höchster Belastung (Richtwerte, Summe 5,25 und 18) */
const FLOW: Record<OrganId, readonly [number, number]> = {
  muskeln: [1.05, 14],
  gehirn: [0.75, 0.75],
  herz: [0.25, 0.8],
  nieren: [1.1, 0.6],
  verdauung: [1.35, 0.6],
  haut: [0.35, 1],
  rest: [0.4, 0.25],
};

export interface Load {
  /** Schläge pro Minute */
  rate: number;
  /** Schlagvolumen in mL */
  stroke: number;
  /** Herzminutenvolumen in L/min */
  output: number;
  organs: Record<OrganId, number>;
}

/** Herzminutenvolumen in L/min */
export const cardiacOutput = (rate: number, stroke: number): number => (rate * stroke) / 1000;

/** Belastung 0…100 %: Puls 75 → 180, Schlagvolumen 70 → 100 mL (erreicht bei halber Belastung) */
export function load(percent: number): Load {
  const b = Math.max(0, Math.min(1, percent / 100));
  const rate = Math.round(75 + 105 * b);
  const stroke = Math.round(70 + 30 * Math.min(1, b / 0.5));
  const output = cardiacOutput(rate, stroke);
  const organs = Object.fromEntries(ORGANS.map((o) => [o, FLOW[o][0] + (FLOW[o][1] - FLOW[o][0]) * b])) as Record<OrganId, number>;
  // die Muskeln bekommen, was die anderen Organe übrig lassen
  organs.muskeln = output - ORGANS.reduce((s, o) => s + (o === 'muskeln' ? 0 : organs[o]), 0);
  return { rate, stroke, output, organs };
}
