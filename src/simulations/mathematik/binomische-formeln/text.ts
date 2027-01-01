/** Terme in üblicher Schreibweise. */
import { formatNumber } from '../../../sim-core';

export type Lang = 'de' | 'en';
export const num = (x: number, l: Lang, d = 3): string => formatNumber(x, l, { decimals: d });

/** Summe aus Gliedern „k · Name“: „x² − 4x + 4“, „−x + 3“. */
export function sumText(terms: readonly (readonly [number, string])[], l: Lang): string {
  let out = '';
  for (const [k, name] of terms) {
    if (k === 0) continue;
    const abs = Math.abs(k);
    const s = abs === 1 && name ? '' : num(abs, l);
    out += out ? ` ${k < 0 ? '−' : '+'} ${s}${name}` : `${k < 0 ? '−' : ''}${s}${name}`;
  }
  return out || '0';
}
