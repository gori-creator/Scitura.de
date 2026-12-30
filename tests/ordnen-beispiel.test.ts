import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync, existsSync } from 'node:fs';

/** Ordnen-Aufgaben: Ein festes Beispiel wie „z. B. 2143“ könnte zufällig die Lösung sein. */
describe('Beispiele in Ordnen-Aufgaben (Biologie)', () => {
  const root = 'src/simulations/biologie';
  for (const id of readdirSync(root)) {
    const file = `${root}/${id}/tasks.ts`;
    if (!existsSync(file)) continue;
    it(id, () => {
      expect(readFileSync(file, 'utf8')).not.toMatch(/(z\.(\s|\\u00a0)B\.|e\.g\.) 2143/);
    });
  }
});
