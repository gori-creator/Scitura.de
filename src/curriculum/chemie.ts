import { L } from './helpers';
import type { Subject } from './types';

/**
 * Chemie im Aufbau: versteckt (`hidden`), nur über den direkten Link erreichbar
 * (/de/chemie/, /en/chemistry/), `noindex`, nirgends verlinkt oder gezählt.
 * Öffentlich wird das Fach erst, wenn die meisten Lehrplanthemen abgedeckt sind.
 */
export const chemie: Subject = {
  id: 'chemie',
  slug: L('chemie', 'chemistry'),
  title: L('Chemie', 'Chemistry'),
  description: L(
    'Teilchenmodell, Atombau, Reaktionen und Gleichgewichte – in Vorbereitung.',
    'Particle model, atomic structure, reactions and equilibria – in preparation.',
  ),
  status: 'planned',
  hidden: true,
  areas: [],
};
