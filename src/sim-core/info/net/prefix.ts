/** Netzadressen mit Präfix („192.168.4.0/22“) und die Suche nach dem längsten passenden. */
import { parseIpv4 } from './ipv4';

export interface Prefix {
  /** 32 Zeichen 0 oder 1. */
  bits: string;
  length: number;
}

/** Adresse als 32 Bit; `null` bei ungültiger Adresse. */
export function ipv4Bits(s: string): string | null {
  const a = parseIpv4(s);
  return a ? a.map((n) => n.toString(2).padStart(8, '0')).join('') : null;
}

export function parsePrefix(s: string): Prefix | null {
  const [ip, len, more] = s.trim().split('/');
  const bits = ipv4Bits(ip ?? '');
  if (!bits || more !== undefined || !/^\d{1,2}$/.test(len ?? '') || Number(len) > 32) return null;
  return { bits, length: Number(len) };
}

/** Wie viele Bits stimmen von links an überein? */
export function commonBits(a: string, b: string): number {
  let i = 0;
  while (i < 32 && a[i] === b[i]) i++;
  return i;
}

export function inPrefix(ip: string, prefix: string): boolean {
  const a = ipv4Bits(ip);
  const p = parsePrefix(prefix);
  return a !== null && p !== null && commonBits(a, p.bits) >= p.length;
}

/** Index der Zeile mit dem längsten passenden Präfix; −1, wenn keine passt. */
export function longestMatch(ip: string, prefixes: readonly string[]): number {
  let best = -1;
  prefixes.forEach((p, i) => {
    if (inPrefix(ip, p) && (best < 0 || parsePrefix(p)!.length > parsePrefix(prefixes[best]!)!.length)) best = i;
  });
  return best;
}
