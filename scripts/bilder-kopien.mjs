/**
 * Verteilt mehrfach gebrauchte Fotos: Zeilen der Bilder-Wunschliste mit dem Stand
 * „Kopie von `ordner/datei.webp` …“ bekommen eine Kopie, sobald die Quelle geliefert ist.
 * Vorhandene Dateien werden nie überschrieben. Aufruf: node scripts/bilder-kopien.mjs [--probe]
 */
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';

const LIST = 'docs/BILDER-WUNSCHLISTE.md';
const ROOT = 'src/assets/sims/';
const probe = process.argv.includes('--probe');
let copied = 0;
let waiting = 0;

const lines = readFileSync(LIST, 'utf8')
  .split('\n')
  .map((line) => {
    const source = /\| Kopie von `([\w./-]+)` \(Runde \d+ Nr\. \d+\) \|\s*$/.exec(line)?.[1];
    if (!source) return line;
    // Runde 109 führt den Stand zusätzlich in der Prompt-Tabelle; dort steht kein Ordner
    const done = line.replace(/\| Kopie von (`[\w./-]+`) .*$/, '| übernommen aus $1 |');
    const cells = line.split('|').map((c) => c.trim().replace(/^`|`$/g, ''));
    if (cells.length < 9) return existsSync(ROOT + source) && !probe ? done : line;
    const file = cells[2];
    const folder = cells.at(-4);
    if (!file || !folder || !/^[\w-]+\.webp$/.test(file) || !/^[\w-]+$/.test(folder)) throw new Error(`Zeile nicht lesbar: ${line}`);
    if (!existsSync(ROOT + source)) {
      waiting++;
      return line;
    }
    const target = `${ROOT}${folder}/${file}`;
    copied++;
    console.log(`${source} → ${folder}/${file}`);
    if (probe) return line;
    if (!existsSync(target)) {
      mkdirSync(dirname(target), { recursive: true });
      copyFileSync(ROOT + source, target);
    }
    return done;
  });

if (!probe) writeFileSync(LIST, lines.join('\n'));
console.log(`${copied} kopiert, ${waiting} warten noch auf die Lieferung`);
