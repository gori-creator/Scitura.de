/** Zahlen mit passender Einheit (Länge, Frequenz, Energie, Zeit). */
import { MINUS, type Formatter } from '../../../sim-core';

const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';

/** Zehnerpotenz-Hochzahl als Zeichen, z. B. ⁻⁵. */
export function sup(n: number): string {
  return String(n)
    .replace(/-/g, '⁻')
    .replace(/\d/g, (d) => SUP[Number(d)]!);
}

const digits = (v: number): number => (v < 10 ? 2 : v < 100 ? 1 : 0);

function withUnit(fmt: Formatter, x: number, units: readonly [number, string][]): string {
  const [f, u] = units.find(([k]) => x >= k * 0.999) ?? units[units.length - 1]!;
  return `${fmt.num(x / f, digits(x / f))}\u00a0${u}`;
}

export function lengthText(fmt: Formatter, x: number): string {
  return withUnit(fmt, x, [
    [1e3, 'km'],
    [1, 'm'],
    [1e-2, 'cm'],
    [1e-3, 'mm'],
    [1e-6, 'µm'],
    [1e-9, 'nm'],
    [1e-12, 'pm'],
    [1e-15, 'fm'],
  ]);
}

export function freqText(fmt: Formatter, f: number): string {
  return withUnit(fmt, f, [
    [1e18, 'EHz'],
    [1e15, 'PHz'],
    [1e12, 'THz'],
    [1e9, 'GHz'],
    [1e6, 'MHz'],
    [1e3, 'kHz'],
    [1, 'Hz'],
  ]);
}

/** Photonenenergie in eV (keV, MeV), sehr kleine Werte als Zehnerpotenz. */
export function energyText(fmt: Formatter, e: number): string {
  if (e >= 1e6) return `${fmt.num(e / 1e6, 2)}\u00a0MeV`;
  if (e >= 1e3) return `${fmt.num(e / 1e3, 1)}\u00a0keV`;
  if (e >= 0.01) return `${fmt.num(e, e < 1 ? 3 : 2)}\u00a0eV`;
  const ex = Math.floor(Math.log10(e));
  return `${fmt.num(e / 10 ** ex, 2)}\u00a0·\u00a010${sup(ex)}\u00a0eV`;
}

export function timeText(fmt: Formatter, t: number): string {
  if (t === 0) return '0\u00a0s';
  if (t < 1e-6) return `${fmt.num(t * 1e9, 1)}\u00a0ns`;
  if (t < 1e-3) return `${fmt.num(t * 1e6, 1)}\u00a0µs`;
  if (t < 1) return `${fmt.num(t * 1e3, 1)}\u00a0ms`;
  if (t < 120) return `${fmt.num(t, 2)}\u00a0s`;
  return `${fmt.num(t / 60, 1)}\u00a0min`;
}

/** Zehnerpotenz als Text „10ⁿ“ mit typografischem Minus. */
export const pow10 = (n: number): string => `10${sup(n)}`.replace('-', MINUS);
