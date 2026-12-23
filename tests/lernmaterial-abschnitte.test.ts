import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { sectionKeyOf, taskCountOf } from '../src/lib/page-art';

/** Überschriften der zweiten Ebene in ihrer Reihenfolge. */
const titles = (path: string) => [...readFileSync(path, 'utf8').matchAll(/^## (.+)$/gm)].map((m) => m[1]!);

describe('Abschnitte des Lernmaterials', () => {
  it('werden am Text der Überschrift erkannt', () => {
    expect(sectionKeyOf('Aufgaben')).toBe('aufgaben');
    expect(sectionKeyOf('Try it out')).toBe('ausprobieren');
    expect(sectionKeyOf('Für Lehrkräfte')).toBe('unterricht');
    expect(sectionKeyOf('Aufgaben der Schichten und das OSI-Modell')).toBe('worum-geht-es');
    expect(sectionKeyOf('Typische Fehler')).toBe('worum-geht-es');
  });

  it('zählt Aufgaben als Unterüberschrift oder als aufklappbare Lösung', () => {
    expect(taskCountOf('## A\n### x\n## Aufgaben\n### 1\n<details>\n### 2\n<details>\n## Für Lehrkräfte\n### y')).toBe(2);
    expect(taskCountOf('## Tasks\n**1.** a\n<details>\n**2.** b\n<details>\n**3.** c\n<details>')).toBe(3);
    expect(taskCountOf('## Aufgaben\r\n### 1')).toBe(1);
  });

  for (const lang of ['de', 'en']) {
    const dir = `src/content/simulations/${lang}`;
    it(`${lang}: jeder Text hat genau einen Abschnitt mit Aufgaben und höchstens einen zum Ausprobieren`, () => {
      const wrong = readdirSync(dir)
        .filter((f) => f.endsWith('.md'))
        .filter((f) => {
          const keys = titles(`${dir}/${f}`).map(sectionKeyOf);
          return keys.filter((k) => k === 'aufgaben').length !== 1 || keys.filter((k) => k === 'ausprobieren').length > 1;
        });
      expect(wrong).toEqual([]);
    });
  }
});
