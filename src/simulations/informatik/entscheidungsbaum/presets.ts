import { txt as L } from './datasets';

/** Hält die Werte als feste Zeichenketten (sonst passt der Typ nicht zu den Auswahlreglern). */
const val = <const T>(values: T): T => values;
const auto = { mx: 'gini', mt: 3, oh: '-', fr: '' } as const;

export const PRESETS = [
  { id: 'data', label: L('Daten: 12 Tiere zum Lernen', 'Data: 12 animals to learn from'), values: val({ mode: 'daten', ds: 'tiere', dt: 'train', ex: '1' }) },
  { id: 'data-test', label: L('Daten: Testtiere mit Überraschungen', 'Data: test animals with surprises'), values: val({ mode: 'daten', ds: 'tiere', dt: 'test', ex: '3' }) },
  { id: 'build', label: L('Tiere selbst einteilen', 'Sort the animals yourself'), values: val({ mode: 'hand', ds: 'tiere', bt: '', kn: '', gw: '', vs: true }) },
  { id: 'build-ready', label: L('Fertiger Baum mit zwei Fragen', 'Finished tree with two questions'), values: val({ mode: 'hand', ds: 'tiere', bt: 'a-b', kn: '', gw: '', vs: true }) },
  { id: 'build-limit', label: L('Messwerte: die richtige Grenze finden', 'Measurements: find the right limit'), values: val({ mode: 'hand', ds: 'wetter', bt: '', kn: '', gw: '', vs: true }) },
  { id: 'learn', label: L('Der Rechner lernt: Tiere', 'The computer learns: animals'), values: val({ ...auto, mode: 'lernen', ds: 'tiere', st: '0' }) },
  { id: 'learn-mail', label: L('Spamfilter lernen', 'Learning a spam filter'), values: val({ ...auto, mode: 'lernen', ds: 'post', st: '0' }) },
  { id: 'learn-errors', label: L('Nur Fehler zählen reicht nicht', 'Counting mistakes is not enough'), values: val({ ...auto, mode: 'lernen', ds: 'post', mx: 'errors', st: '99' }) },
  { id: 'learn-missing', label: L('Lernen ohne Vögel', 'Learning without birds'), values: val({ ...auto, mode: 'lernen', ds: 'tiere', oh: '1', st: '99' }) },
  { id: 'test', label: L('Testen: Tier für Tier', 'Testing: animal by animal'), values: val({ ...auto, mode: 'testen', ds: 'tiere', dt: 'test', bq: 'gelernt', st: '0' }) },
  { id: 'test-platypus', label: L('Der Baum irrt: Schnabeltier', 'The tree is wrong: platypus'), values: val({ ...auto, mode: 'testen', ds: 'tiere', dt: 'test', bq: 'gelernt', st: '7' }) },
  { id: 'test-missing', label: L('Testen ohne Vögel im Training', 'Testing without birds in training'), values: val({ ...auto, mode: 'testen', ds: 'tiere', dt: 'test', bq: 'gelernt', oh: '1', st: '99' }) },
  { id: 'test-fruit', label: L('40 Früchte testen', 'Test 40 fruits'), values: val({ ...auto, mode: 'testen', ds: 'obst', dt: 'test', bq: 'gelernt', mt: 2, st: '999' }) },
  { id: 'depth-good', label: L('Tiefe 2: einfach und gut', 'Depth 2: simple and good'), values: val({ mode: 'tiefe', td: 2, pk: 'beide' }) },
  { id: 'depth-over', label: L('Tiefe 4: auswendig gelernt', 'Depth 4: learned by heart'), values: val({ mode: 'tiefe', td: 4, pk: 'test' }) },
  { id: 'practice', label: L('Üben: Baum selbst bauen', 'Practice: build a tree yourself'), values: val({ mode: 'ueben', qn: 6, qa: '', kn: '', gw: '' }) },
];
