import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * Ältere Schul-iPads (iPad Air 2, iPad mini 4) bleiben bei iPadOS 15. Der Build
 * übersetzt neue Syntax, aber keine neuen Schnittstellen und keine neuen Muster
 * in regulären Ausdrücken. Diese Prüfung verbietet im Code Dinge, die Safari 15
 * nicht kennt und die dort eine Simulation oder Seite ganz ausfallen lassen:
 *
 * - Lookbehind in regulären Ausdrücken (`(?<= )`, `(?<! )`, erst Safari 16.4):
 *   schon das Laden der Datei scheitert mit einem Syntaxfehler.
 * - `ctx.roundRect()` / `path.roundRect()` (erst Safari 16): stattdessen
 *   `roundRect` bzw. `roundRectPath` aus `src/sim-core`.
 * - neuere Array- und Objekt-Methoden (Safari 16 und später).
 */

const SRC = join(__dirname, '..', 'src');

function filesIn(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? filesIn(path) : [path];
  });
}

const files = filesIn(SRC).filter((f) => /\.(ts|js|mjs|astro)$/.test(f));

const FORBIDDEN: [RegExp, string][] = [
  [/\(\?<[=!]/, 'Lookbehind im regulären Ausdruck (Safari 16.4)'],
  [/\b\w+\.roundRect\(/, 'eingebautes roundRect() (Safari 16) – roundRect/roundRectPath aus sim-core nehmen'],
  [/\.(findLast|findLastIndex|toSorted|toReversed|toSpliced)\(/, 'neue Array-Methode (Safari 15.4/16)'],
  [/\b(Object|Map)\.groupBy\b|Promise\.withResolvers|Array\.fromAsync/, 'neue Schnittstelle (Safari 17)'],
];

describe('Browser-Kompatibilität (Safari 15 auf älteren iPads)', () => {
  it('findet Code-Dateien', () => {
    expect(files.length).toBeGreaterThan(100);
  });

  it('benutzt nichts, was Safari 15 fehlt', () => {
    const found: string[] = [];
    for (const f of files) {
      const lines = readFileSync(f, 'utf8').split('\n');
      lines.forEach((line, i) => {
        const code = line.replace(/^\s*(\/\/|\*).*$/, '');
        for (const [re, what] of FORBIDDEN) if (re.test(code)) found.push(`${relative(SRC, f)}:${i + 1}: ${what}`);
      });
    }
    expect(found).toEqual([]);
  });
});
