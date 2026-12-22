/** IPv4-Adressen lesen und einordnen. */

/** Vier Zahlen 0 … 255 ohne führende Nullen; sonst `null`. */
export function parseIpv4(s: string): [number, number, number, number] | null {
  const parts = s.trim().split('.');
  if (parts.length !== 4) return null;
  const nums = parts.map((p) => (/^(0|[1-9]\d{0,2})$/.test(p) ? Number(p) : -1));
  return nums.every((n) => n >= 0 && n <= 255) ? (nums as [number, number, number, number]) : null;
}

export const formatIpv4 = (a: readonly number[]): string => a.join('.');

/** Private Bereiche nach RFC 1918: 10/8, 172.16/12, 192.168/16. */
export function isPrivateIpv4(s: string): boolean {
  const a = parseIpv4(s);
  if (!a) return false;
  return a[0] === 10 || (a[0] === 172 && a[1] >= 16 && a[1] <= 31) || (a[0] === 192 && a[1] === 168);
}
