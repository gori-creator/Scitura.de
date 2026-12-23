import { maskOf, animalOf } from './kb';

const L = (de: string, en: string) => ({ de, en });

/** Beispiele: Jedes zeigt genau, was sein Name sagt. */
export const PRESETS = [
  { id: 'familie', label: L('Familie: alle Folgerungen', 'Family: all conclusions'), values: { mode: 'fakten' as const, sel: 11 } },
  { id: 'ohne', label: L('Ein Fakt fehlt', 'One fact missing'), values: { mode: 'fakten' as const, off: '3', sel: 1 } },
  { id: 'geschwister', label: L('Anfrage mit Variable: Geschwister', 'Query with variable: siblings'), values: { mode: 'anfrage' as const, q: '4' as const } },
  { id: 'vorfahren', label: L('Suchbaum: alle Vorfahren von greta', 'Search tree: all ancestors of greta'), values: { mode: 'anfrage' as const, q: '6' as const } },
  { id: 'nein', label: L('Anfrage mit Antwort „nein“', 'Query with answer “no”'), values: { mode: 'anfrage' as const, q: '8' as const } },
  { id: 'papagei', label: L('Papagei bestimmen', 'Identify the parrot'), values: { mode: 'vorwaerts' as const, tier: 'papagei' as const } },
  { id: 'sinnlos', label: L('Sinnlose Namen, gleiches Ergebnis', 'Meaningless names, same result'), values: { mode: 'vorwaerts' as const, tier: 'pinguin' as const, blind: true } },
  { id: 'unbekannt', label: L('Ein Merkmal fehlt', 'One feature missing'), values: { mode: 'vorwaerts' as const, tier: 'frosch' as const, m: maskOf(animalOf('frosch').features.filter((f) => f !== 'kaulquappe')) } },
  { id: 'wege', label: L('Welches Tier? Beide Wege', 'Which animal? Both ways'), values: { mode: 'wege' as const, fr: 'welches' as const, tier: 'hund' as const } },
  { id: 'fledermaus', label: L('Geschlossene Welt: Fledermaus', 'Closed world: the bat'), values: { mode: 'grenzen' as const, gr: 'welt' as const } },
  { id: 'pinguin', label: L('Ausnahme weglassen: Pinguin fliegt', 'Drop the exception: the penguin flies'), values: { mode: 'grenzen' as const, gr: 'ausnahme' as const, ex: false } },
  { id: 'schleife', label: L('Endlosschleife durch Linksrekursion', 'Endless loop by left recursion'), values: { mode: 'grenzen' as const, gr: 'schleife' as const, ro: 'links' as const, st: '14' } },
  { id: 'falsch', label: L('Falsche Regel: fliegender Frosch', 'Wrong rule: the flying frog'), values: { mode: 'grenzen' as const, gr: 'mehr' as const, add: true } },
  { id: 'gelernt', label: L('Regelbasiert gegen gelernt', 'Rule-based versus learned'), values: { mode: 'grenzen' as const, gr: 'gelernt' as const } },
];
