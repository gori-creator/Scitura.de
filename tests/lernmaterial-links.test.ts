import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { allSimulations } from '../src/curriculum';
import { LANGS } from '../src/i18n/config';
import { allRoutes, routeSegments } from '../src/lib/routes';
import { sanitize, valuesEqual } from '../src/sim-core/params';
import type { ParamDef, SimulationDefinition } from '../src/sim-core/types';
import { registry } from '../src/simulations/registry';

/**
 * Links aus dem Lernmaterial in die Simulation (`[Text](?mode=…&a=3)`) müssen genau
 * den gemeinten Zustand herstellen. Sonst sieht die Lehrkraft beim Klick etwas
 * anderes als im Text beschrieben – ohne jede Fehlermeldung, denn die Simulation
 * ersetzt unbekannte oder ungültige Werte still durch den Standard.
 *
 * Geprüft wird je Link: Schlüssel existiert, Wert übersteht `sanitize` unverändert
 * (Auswahlwert vorhanden, Zahl im Bereich und auf dem Raster).
 */
const DIR = 'src/content/simulations';
const LINK = /\]\(\?([^)\s#]+)\)/g;

interface Problem {
  file: string;
  link: string;
  key: string;
  why: string;
}

function checkLink(def: SimulationDefinition, query: string): { key: string; why: string }[] {
  const defs = new Map((def.params as readonly ParamDef[]).map((p) => [p.key, p]));
  const params = new URLSearchParams(query);
  const out: { key: string; why: string }[] = [];
  for (const [key, raw] of params) {
    if (key.startsWith('_')) continue;
    const p = defs.get(key);
    if (!p) {
      out.push({ key, why: 'unbekannter Parameter' });
      continue;
    }
    const parsed =
      p.type === 'number' ? Number(raw.replace(',', '.')) : p.type === 'boolean' ? raw === '1' || raw === 'true' : raw;
    if (!valuesEqual(sanitize(p, parsed), parsed as never)) out.push({ key, why: `Wert „${raw}“ wird zu „${String(sanitize(p, parsed))}“` });
  }
  return out;
}

describe.each(LANGS)('Lernmaterial %s: Links in die Simulation', (lang) => {
  const files = readdirSync(`${DIR}/${lang}`).filter((f) => f.endsWith('.md'));
  it('setzen nur gültige Werte', async () => {
    const problems: Problem[] = [];
    for (const file of files) {
      const id = file.slice(0, -3);
      const load = registry[id];
      if (!load) continue;
      const def = await load();
      const text = readFileSync(`${DIR}/${lang}/${file}`, 'utf8');
      for (const m of text.matchAll(LINK)) {
        const query = m[1]!.replace(/&amp;/g, '&');
        for (const p of checkLink(def, query)) problems.push({ file: `${lang}/${file}`, link: `?${query}`, ...p });
      }
    }
    expect(problems.map((p) => `${p.file}  ${p.link}  ${p.key}: ${p.why}`)).toEqual([]);
  }, 120_000);

  /** Querlinks wie `[Quicksort](../quicksort/)`: Der Adressname hängt von der Sprache ab. */
  it('Querlinks führen zu Seiten, die es in dieser Sprache gibt', () => {
    const pages = new Set(allRoutes().map((r) => `/${routeSegments(lang, r).join('/')}/`));
    const ids = new Set(allSimulations().map((s) => s.id));
    const broken: string[] = [];
    for (const file of files) {
      const id = file.slice(0, -3);
      if (!ids.has(id)) continue;
      const here = `https://x.example/${routeSegments(lang, { kind: 'simulation', id }).join('/')}/`;
      const text = readFileSync(`${DIR}/${lang}/${file}`, 'utf8');
      for (const m of text.matchAll(/\]\((\.\.\/[^)\s?#]*)/g)) if (!pages.has(new URL(m[1]!, here).pathname)) broken.push(`${lang}/${file}  ${m[1]}`);
    }
    expect(broken).toEqual([]);
  });
});
