/** Rechenmodell: Kreislauf des Rinderbandwurms, Zeckenstufen, Mistel, Kuckuck und Wirtsvogel. */

/* ---------- Bandwurm ---------- */
/** Glieder am Tag (Richtwert 4 bis 9) und Eier je Glied */
export const SEGMENTS = 6;
export const EGGS = 100000;
/** Sperre 1 bis 4 liegt auf dem Weg von Station `stop − 1` zur nächsten; 0: keine Sperre */
export const closed = (stop: number): boolean => stop === 0;
/** kommt der Bandwurm noch zu Station `i` (0 Mensch, 1 Weide, 2 Rind, 3 Fleisch)? Der Mensch am Anfang hat ihn schon. */
export const reached = (stop: number, i: number): boolean => i === 0 || stop === 0 || i < stop;

/* ---------- Zecke ---------- */
/** Ei, Larve, Nymphe, erwachsene Zecke: Beine, Größe ungesogen in mm, größte Höhe im Modell in cm */
export const STAGES = [
  { legs: 0, mm: 0.5, reach: 0 },
  { legs: 6, mm: 0.5, reach: 30 },
  { legs: 8, mm: 1.2, reach: 80 },
  { legs: 8, mm: 3, reach: 120 },
] as const;
/** Rückenhöhe der Tiere in cm (Richtwerte) */
export const HOSTS = [
  { id: 'waldmaus', top: 6 },
  { id: 'amsel', top: 18 },
  { id: 'hund', top: 50 },
  { id: 'reh', top: 75 },
] as const;
export const sitAt = (stage: number, height: number): number => Math.min(height, STAGES[stage]!.reach);
/** streift das Tier die Zecke in dieser Höhe ab? */
export const brushes = (host: number, height: number): boolean => height <= HOSTS[host]!.top;

/* ---------- Mistel ---------- */
/** eigener Zucker, 0 bis 1: Sättigungskurve; ohne Blattgrün keiner */
export const ownSugar = (green: boolean, light: number): number => (green ? 1 - Math.exp(-Math.max(0, light) / 35) : 0);

/* ---------- Kuckuck ---------- */
/** Ablehnung bei ganz unähnlichem Ei: Teichrohrsänger, Heckenbraunelle (gewählte Werte) */
export const STRICT = [0.8, 0.05] as const;
export const rejects = (host: number, likeness: number): number => STRICT[host]! * (1 - likeness);
export const GENERATIONS = 40;
const BINS = 21;
/**
 * Mittlere Ähnlichkeit der Kuckuckseier je Generation. Die Eier sind von Anfang an
 * verschieden; entfernte Eier haben keine Nachkommen, kleine Abweichungen kommen vor.
 */
export function likeness(host: number, start: number): number[] {
  const at = (i: number) => i / (BINS - 1);
  // Binomialverteilung: im Mittel genau `start`, mit etwas Streuung
  const n = BINS - 1;
  let c = 1;
  let d = Array.from({ length: BINS }, (_, i) => {
    if (i > 0) c *= (n - i + 1) / i;
    return c * start ** i * (1 - start) ** (n - i);
  });
  const mean = () => {
    const s = d.reduce((a, b) => a + b, 0);
    d = d.map((x) => x / s);
    return d.reduce((a, x, i) => a + x * at(i), 0);
  };
  const out = [mean()];
  for (let g = 1; g <= GENERATIONS; g++) {
    const kept = d.map((x, i) => x * (1 - rejects(host, at(i))));
    d = kept.map((x, i) => 0.9 * x + 0.05 * (kept[i - 1] ?? x) + 0.05 * (kept[i + 1] ?? x));
    out.push(mean());
  }
  return out;
}
