/** Zahlen als Text: Tausender erst ab fünf Stellen gruppieren, Basis als echter Index. */
export const big = (n: number): string => (n < 10000 ? String(n) : String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '\u202f'));
