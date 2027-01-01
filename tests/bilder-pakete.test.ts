import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';

interface Target {
  file: string;
  final: string;
  w: number;
  h: number;
}
interface Sheet {
  id: string;
  cols: number;
  rows: number;
  prompt: string;
  cells: { name: string; sim: string; targets: Target[] }[];
}
interface Paket {
  id: string;
  sheets: Sheet[];
}

describe('Bildpakete (docs/bilder-pakete)', () => {
  const { pakete } = JSON.parse(readFileSync('docs/bilder-pakete/pakete.json', 'utf8')) as { pakete: Paket[] };
  const sheets = pakete.flatMap((p) => p.sheets);

  it('jedes Paket hat eine Datei mit allen Bögen', () => {
    for (const p of pakete) {
      const text = readFileSync(`docs/bilder-pakete/${p.id}.md`, 'utf8');
      for (const s of p.sheets) expect(text).toContain(s.prompt);
    }
  });

  it('jede Zieldatei kommt genau einmal vor und gehört zu einer Simulation', () => {
    const files = sheets.flatMap((s) => s.cells.flatMap((c) => c.targets.map((t) => t.file)));
    expect(new Set(files).size).toBe(files.length);
    const sims = new Set(files.map((f) => f.split('/')[1] === 'vorschau' ? f.split('/')[2]!.replace('.webp', '') : f.split('/')[1]!));
    // Bilder dürfen auch vorab bestellt werden: dann muss die Simulation im Biologie-Plan stehen (Tabellenzeile mit Nummer).
    const plan = readFileSync('docs/agenten/AUFTRAG-BIOLOGIE-SITZUNG.md', 'utf8');
    const planned = new Set([...plan.matchAll(/^\| \d+(?: ✓[^|]*)? \| `([a-z0-9-]+)` \|/gm)].map((m) => m[1]!));
    for (const id of sims) expect(existsSync(`src/content/simulations/de/${id}.md`) || planned.has(id), id).toBe(true);
  });

  it('kein Bogen hat mehr Motive als Felder', () => {
    for (const s of sheets) expect(s.cells.length, s.id).toBeLessThanOrEqual(s.cols * s.rows);
  });
});
