import { describe, expect, it } from 'vitest';

type TableModule = { visibleRows?: (total: number, height: number, active?: number) => number[] };
const tables = {
  ...import.meta.glob<TableModule>('../src/simulations/*/*/table.ts', { eager: true }),
  ...import.meta.glob<TableModule>('../src/sim-core/math-board/table.ts', { eager: true }),
};

describe('Wertetabellen: die gewählte Zeile bleibt sichtbar', () => {
  const list = Object.entries(tables).filter(([, m]) => typeof m.visibleRows === 'function');
  // Die Tabelle im Tafel-Kern steht für fünf Simulationen
  it('findet die Tabellen', () => expect(list.length).toBeGreaterThanOrEqual(3));

  it.each(list)('%s', (_, m) => {
    for (const total of [5, 10, 21])
      for (const height of [60, 90, 120, 150, 260, 900])
        for (let active = 0; active < total; active++) {
          const rows = m.visibleRows!(total, height, active);
          const real = rows.filter((i) => i >= 0);
          expect(real).toContain(active);
          // aufsteigend, ohne Dopplung, und nicht länger als der Platz (mindestens vier Zeilen)
          expect(real).toEqual([...new Set(real)].sort((a, b) => a - b));
          expect(rows.length).toBeLessThanOrEqual(Math.max(4, Math.floor((height - 6) / 19) - 1));
        }
  });
});
