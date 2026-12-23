import { txt as L } from './data';

/** Hält die Werte als feste Zeichenketten (sonst passt der Typ nicht zu den Auswahlreglern). */
const val = <const T>(values: T): T => values;

export const PRESETS = [
  { id: 'fruit', label: L('Obst sortieren: k = 3 Schritt für Schritt', 'Sorting fruit: k = 3 step by step'), values: val({ mode: 'schritt', ds: 'obst', k: 3, art: 'punkte', sn: 1, cs: '', st: '0', sel: 1 }) },
  { id: 'stops', label: L('Stadtplan: vier Bushaltestellen suchen', 'Town map: find four bus stops'), values: val({ mode: 'schritt', ds: 'stadt', k: 4, art: 'punkte', sn: 2, cs: '', st: '0', sel: 1 }) },
  { id: 'anywhere', label: L('Startzentren an beliebigen Orten: eine Gruppe bleibt leer', 'Start centres anywhere: one group stays empty'), values: val({ mode: 'schritt', ds: 'obst', k: 3, art: 'orte', sn: 2, cs: '', st: '3', sel: 3 }) },
  { id: 'own', label: L('Alle Zentren in einer Ecke starten', 'Start all centres in one corner'), values: val({ mode: 'schritt', ds: 'knoepfe', k: 3, art: 'punkte', sn: 1, cs: '1|1 2|1 1|2', st: '1', sel: 1 }) },
  { id: 'starts', label: L('Sechs Starts, verschiedene Ergebnisse', 'Six starts, different results'), values: val({ mode: 'start', ds: 'stadt', k: 4, art: 'punkte', hs: 1 }) },
  { id: 'starts-fruit', label: L('Obst mit k = 4: kleine Unterschiede', 'Fruit with k = 4: small differences'), values: val({ mode: 'start', ds: 'obst', k: 4, art: 'punkte', hs: 1 }) },
  { id: 'elbow', label: L('Ellenbogen: Wie viele Siedlungen?', 'Elbow: how many settlements?'), values: val({ mode: 'wahl', ds: 'stadt', wk: 4 }) },
  { id: 'all', label: L('Jeder Punkt allein: Fehler 0', 'Every point on its own: error 0'), values: val({ mode: 'wahl', ds: 'obst', wk: 22 }) },
  { id: 'no-elbow', label: L('Zufallspunkte: kein klarer Knick', 'Random points: no clear bend'), values: val({ mode: 'wahl', ds: 'gleich', wk: 3 }) },
  { id: 'rings', label: L('Zwei Ringe: k-Means scheitert', 'Two rings: k-means fails'), values: val({ mode: 'grenzen', g: 'ringe', nm: false }) },
  { id: 'units', label: L('Gramm gegen Süße: Einheiten entscheiden', 'Grams against sweetness: units decide'), values: val({ mode: 'grenzen', g: 'einheiten', nm: false }) },
  { id: 'units-scaled', label: L('Nach dem Umrechnen der Achsen', 'After rescaling the axes'), values: val({ mode: 'grenzen', g: 'einheiten', nm: true }) },
  { id: 'colors', label: L('Ein Bild mit nur 4 Farben', 'A picture with only 4 colours'), values: val({ mode: 'farben', bild: 'haus', fk: 4 }) },
  { id: 'colors-two', label: L('Obstbild mit 2 Farben', 'Fruit picture with 2 colours'), values: val({ mode: 'farben', bild: 'obst', fk: 2 }) },
  { id: 'myth', label: L('Irrtum: Gruppen gibt es, wenn k-Means sie findet', 'Misconception: found groups must exist'), values: val({ mode: 'irrtum', ir: 6 }) },
  { id: 'practice', label: L('Üben: Aufgabe 1', 'Practice: task 1'), values: val({ mode: 'ueben', qn: 1, qa: '' }) },
];
