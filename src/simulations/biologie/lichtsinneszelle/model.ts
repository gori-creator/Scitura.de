/**
 * Rechenmodell der Lichtsinneszelle (Stäbchen). Die Zahlen sind Modellwerte: Spannung,
 * Verstärkung und Schwellenkurven sind gewählt, damit man die Zusammenhänge sieht.
 */

/* ---------- Spannung ---------- */

/** Spannung im Dunkeln (mV), Modell */
export const U_DARK = -35;
/** Spannung bei sehr hellem Licht (mV), Modell */
export const U_LIGHT = -60;
/** Lichtteilchen je Blitz, bei denen die Antwort halb so groß ist (Modell) */
export const I_HALF = 30;
export const I_MAX = 1000;

/** Änderung gegen den Dunkelwert (mV, positiv = tiefer) */
export const drop = (i: number): number => (U_DARK - U_LIGHT) * (Math.max(0, i) / (Math.max(0, i) + I_HALF));
/** U = −35 mV − 25 mV · I/(I + 30) */
export const voltage = (i: number): number => U_DARK - drop(i);

/** Zeitfenster der Spur (ms) und Beginn des Blitzes */
export const T_SPAN = 1600;
export const T_FLASH = 100;
const RISE = 150;
const FALL = 260;

/** Form der Antwort (0 bis 1); die Tiefe hängt nur von der Lichtstärke ab, die Dauer nur von der Breite (Modell). */
export function shape(t: number, dauer: number): number {
  const s = t - T_FLASH;
  if (s <= 0) return 0;
  if (s < RISE) return Math.sin((Math.PI / 2) * (s / RISE));
  const hold = RISE + dauer;
  if (s < hold) return 1;
  return Math.exp(-(s - hold) / FALL);
}
export const trace = (t: number, i: number, dauer: number): number => U_DARK - drop(i) * shape(t, dauer);

/** aufgenommene Lichtstärken aus dem Text-Parameter („1,30,300“) */
export function recorded(s: string): number[] {
  const out = s
    .split(',')
    .map((x) => (x.trim() === '' ? NaN : Number(x)))
    .filter((x) => Number.isInteger(x) && x >= 0 && x <= I_MAX);
  return [...new Set(out)].slice(-12);
}
export const addRecorded = (s: string, i: number): string => recorded([...recorded(s).filter((x) => x !== i), i].join(',')).join(',');

/* ---------- Verstärkung ---------- */

/** cGMP-Moleküle, die im Modell gespalten werden */
export const cgmp = (p: number, v1: number, v2: number): number => p * v1 * v2;
export const transducins = (p: number, v1: number): number => p * v1;

/** Wert je gezeichnetem Punkt: kleinste Einheit, bei der höchstens `max` Punkte entstehen */
export function unitFor(total: number, units: readonly number[], max: number): number {
  return units.find((u) => total / u <= max && total % u === 0) ?? units[units.length - 1]!;
}
export const T_UNITS = [10, 50] as const;
export const C_UNITS = [100, 1000, 5000] as const;
export const T_DOTS = 60;
export const C_DOTS = 150;

/* ---------- Signalkette ---------- */

export type Link = 'rho' | 'meta' | 'trans' | 'pde' | 'cgmp' | 'kanal';
export const CHAIN: readonly Link[] = ['rho', 'meta', 'trans', 'pde', 'cgmp', 'kanal'];
/** Ausgangsreihenfolge des Legespiels (Ziffern 1–6 = richtiger Platz) */
export const START_ORDER = '425163';

/** gültige Reihenfolge der Ziffern 1–6, sonst Ausgangsreihenfolge */
export function order(s: string): number[] {
  const a = [...s].map(Number);
  const ok = a.length === 6 && new Set(a).size === 6 && a.every((x) => x >= 1 && x <= 6);
  return (ok ? a : [...START_ORDER].map(Number)).map((x) => x - 1);
}
export const orderText = (a: readonly number[]): string => a.map((x) => x + 1).join('');
export const rightPlaces = (s: string): number => order(s).filter((x, i) => x === i).length;
/** Karte von Platz `from` auf Platz `to` setzen, die übrigen rücken nach */
export function move(s: string, from: number, to: number): string {
  const a = order(s);
  const [x] = a.splice(from, 1);
  a.splice(Math.max(0, Math.min(5, to)), 0, x!);
  return orderText(a);
}

/** ausgefallenes Glied */
export type Out = 'nein' | 'rho' | 'trans' | 'pde' | 'kanal';
export const OUTS: readonly Out[] = ['nein', 'rho', 'trans', 'pde', 'kanal'];
/** Folge bei Licht: `hyper` Spannung sinkt, `bleibt` wie im Dunkeln, `immer` auch im Dunkeln wie im Licht */
export type Effect = 'hyper' | 'bleibt' | 'immer';
export const effect = (out: Out): Effect => (out === 'nein' ? 'hyper' : out === 'kanal' ? 'immer' : 'bleibt');

/** Läuft Schritt `step` (1–6) noch ab, wenn `out` ausfällt? */
export function runs(step: number, out: Out): boolean {
  if (out === 'nein') return true;
  if (out === 'rho') return false;
  if (out === 'trans') return step <= 2;
  if (out === 'pde') return step <= 3;
  return step <= 5;
}

/* ---------- Dunkelanpassung ---------- */

export const T_ADAPT = 40;
/** Schwelle (Zehnerpotenzen über dem kleinsten Reiz), Modellkurven */
export const coneThreshold = (t: number): number => 3 + 2.5 * Math.exp(-Math.max(0, t) / 2);
export const rodThreshold = (t: number): number => 1 + 5.5 * Math.exp(-Math.max(0, t) / 8);
export const threshold = (t: number): number => Math.min(coneThreshold(t), rodThreshold(t));

/** Zeitpunkt des Knicks in Minuten: Stäbchen werden empfindlicher als Zapfen (Modell) */
export const KINK = (() => {
  let lo = 2;
  let hi = 20;
  for (let i = 0; i < 40; i++) {
    const m = (lo + hi) / 2;
    if (rodThreshold(m) > coneThreshold(m)) lo = m;
    else hi = m;
  }
  return (lo + hi) / 2;
})();
/** Toleranz beim Suchen des Knicks (Minuten) */
export const KINK_TOL = 1.5;

/** Helligkeit der sechs Leuchtpunkte (gleiche Skala wie die Schwelle) */
export const SPOTS = [6, 5, 4, 3.2, 2.2, 1.2] as const;
export const visibleSpots = (t: number): number => SPOTS.filter((s) => s >= threshold(t)).length;

/* ---------- Andere Sinneszellen ---------- */

export type Sense = 'riechen' | 'hoeren' | 'tasten';
export const SENSES: readonly Sense[] = ['riechen', 'hoeren', 'tasten'];
/** Bei allen drei gewählten Beispielen öffnen sich Kanäle; nur beim Sehen schließen sie. */
export const OPENS = true;
