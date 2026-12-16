/**
 * Zahlen für die Startseite (Einstieg und Zahlenband). Alles aus dem Lehrplan und
 * dem Lernmaterial gezählt, nie von Hand – so stimmen sie nach jeder neuen Simulation.
 */
import { getCollection } from 'astro:content';
import { readySimulations } from '../../curriculum';
import { registry } from '../../simulations/registry';

export interface HomeStats {
  total: number;
  math: number;
  physics: number;
  chemistry: number;
  /** Beispiele (presets) aller fertigen Simulationen */
  examples: number;
  /** Aufgaben mit Lösung im deutschen Lernmaterial */
  tasks: number;
}

let cached: Promise<HomeStats> | undefined;

export function homeStats(): Promise<HomeStats> {
  cached ??= (async () => {
    const ready = readySimulations();
    const definitions = await Promise.all(ready.map((s) => registry[s.id]?.()));
    const examples = definitions.reduce((sum, def) => sum + (def?.presets?.length ?? 0), 0);
    // je Aufgabe ein Kasten „Lösung anzeigen“
    const readyIds = new Set(ready.map((s) => s.id));
    const texts = await getCollection('simulationTexts', (e) => e.id.startsWith('de/') && readyIds.has(e.id.slice(3)));
    const tasks = texts.reduce((sum, e) => sum + (e.body?.match(/<summary>\s*Lösung/g)?.length ?? 0), 0);
    return {
      total: ready.length,
      math: ready.filter((s) => s.subject === 'mathematik').length,
      physics: ready.filter((s) => s.subject === 'physik').length,
      chemistry: ready.filter((s) => s.subject === 'chemie').length,
      examples,
      tasks,
    };
  })();
  return cached;
}

/** Auf volle Hundert abgerundet („900+“, „1.500+“ bzw. „1,500+“), darunter genau. */
export function roundedDown(n: number, lang: 'de' | 'en'): string {
  if (n < 100) return String(n);
  return `${(Math.floor(n / 100) * 100).toLocaleString(lang === 'de' ? 'de-DE' : 'en-GB')}+`;
}
