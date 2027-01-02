/** Namen und Texte „Vom Einzeller zum Vielzeller“. */
import { L, type BiText } from '../../../sim-core/bio';
import type { Colony, Creature, Day, Example, Level5, Phase } from './model';

export const CREATURE_NAMES: Record<Creature, BiText> = {
  pantoffeltierchen: L('Pantoffeltierchen', 'Paramecium'),
  amoebe: L('Amöbe', 'Amoeba'),
  euglena: L('Augentierchen', 'Euglena'),
  kieselalgen: L('Kieselalge', 'Diatom'),
};
export const CREATURE_TEXT: Record<Creature, BiText> = {
  pantoffeltierchen: L('Wimpern rundum treiben es durchs Wasser. Es frisst Bakterien.', 'Hair-like cilia all around drive it through the water. It eats bacteria.'),
  amoebe: L('Sie hat keine feste Form und fließt mit Scheinfüßchen.', 'It has no fixed shape and flows with false feet.'),
  euglena: L('Grün, mit Geißel und rotem Augenfleck. Es schwimmt zum Licht.', 'Green, with a flagellum and a red eyespot. It swims towards light.'),
  kieselalgen: L('Ihre Hülle aus Kieselsäure ist fein gemustert. Sie macht Fotosynthese.', 'Its shell of silica has a fine pattern. It carries out photosynthesis.'),
};
export const DAY_NAMES: Record<Day, BiText> = {
  '2': L('nach 2 Tagen', 'after 2 days'),
  '7': L('nach 1 Woche', 'after 1 week'),
  '14': L('nach 2 Wochen', 'after 2 weeks'),
  '21': L('nach 3 Wochen', 'after 3 weeks'),
};
export const PHASE_NAMES: Record<Phase, BiText> = {
  reiz: L('Spüren', 'Sensing'),
  fliessen: L('Hinfließen', 'Flowing there'),
  umschliessen: L('Umschließen', 'Surrounding'),
  verdauen: L('Verdauen', 'Digesting'),
};
export const PHASE_TEXT: Record<Phase, BiText> = {
  reiz: L('Stoffe aus der Nahrung erreichen die Zellmembran. Die Amöbe reagiert darauf, ganz ohne Nase und Nerven.', 'Substances from the food reach the cell membrane. The amoeba reacts to them, without a nose or nerves.'),
  fliessen: L('Das Zellplasma strömt in Scheinfüßchen. Die ganze Zelle fließt zur Nahrung.', 'The cytoplasm streams into false feet. The whole cell flows towards the food.'),
  umschliessen: L('Zwei Scheinfüßchen legen sich um die Nahrung, bis sie sich dahinter treffen.', 'Two false feet wrap around the food until they meet behind it.'),
  verdauen: L('Die Nahrung liegt jetzt in einem Nahrungsbläschen. Dort wird sie zerlegt. Unverdauliches bleibt später zurück.', 'The food now lies in a food vacuole. There it is broken down. Indigestible parts are left behind later.'),
};
export const COLONY_NAMES: Record<Colony, BiText> = {
  chlamydomonas: L('Chlamydomonas', 'Chlamydomonas'),
  gonium: L('Gonium', 'Gonium'),
  eudorina: L('Eudorina', 'Eudorina'),
  volvox: L('Volvox', 'Volvox'),
};
export const COLONY_TEXT: Record<Colony, BiText> = {
  chlamydomonas: L('Ein Einzeller mit zwei Geißeln. Eine Zelle erledigt alles selbst.', 'A single-celled alga with two flagella. One cell does everything itself.'),
  gonium: L('Gleiche Zellen in einer Gallertplatte. Jede kann alles: eine Zellkolonie.', 'Equal cells in a plate of jelly. Each can do everything: a cell colony.'),
  eudorina: L('Eine Hohlkugel aus Zellen, die fast gleich aussehen. Alle schlagen gemeinsam mit den Geißeln.', 'A hollow ball of cells that look almost the same. All beat their flagella together.'),
  volvox: L('Tausende Körperzellen schwimmen und ernähren die Kugel. Nur wenige große Zellen bilden Tochterkugeln. Das ist Arbeitsteilung.', 'Thousands of body cells swim and feed the ball. Only a few large cells form daughter balls. This is division of labour.'),
};
export const ALONE_TEXT: Record<Colony, BiText> = {
  chlamydomonas: L('Sie lebt ohnehin allein und teilt sich weiter.', 'It lives alone anyway and keeps dividing.'),
  gonium: L('Die Zelle lebt weiter. Aus ihren Teilungen entsteht eine neue Platte.', 'The cell lives on. Its divisions form a new plate.'),
  eudorina: L('Hier widersprechen sich die Bücher. Eudorina steht zwischen Kolonie und Vielzeller.', 'Here textbooks disagree. Eudorina stands between colony and multicellular organism.'),
  volvox: L('Eine einzelne Körperzelle kann sich nicht mehr teilen und geht zugrunde. Sie braucht die anderen.', 'A single body cell can no longer divide and dies. It needs the others.'),
};
export const LEVEL_NAMES: Record<Level5, BiText> = {
  z: L('Zelle', 'Cell'),
  g: L('Gewebe', 'Tissue'),
  o: L('Organ', 'Organ'),
  s: L('Organsystem', 'Organ system'),
  l: L('Lebewesen', 'Organism'),
};
export const LEVEL_TEXT: Record<Level5, BiText> = {
  z: L('kleinste lebende Einheit', 'smallest living unit'),
  g: L('viele gleiche Zellen mit derselben Aufgabe', 'many equal cells with the same task'),
  o: L('mehrere Gewebe arbeiten zusammen', 'several tissues work together'),
  s: L('mehrere Organe mit einer gemeinsamen Aufgabe', 'several organs with a shared task'),
  l: L('alle Teile zusammen', 'all parts together'),
};
export const EXAMPLE_NAMES: Record<Example, BiText> = { mensch: L('Mensch', 'Human'), pflanze: L('Sonnenblume', 'Sunflower') };
export const PART_NAMES: Record<Example, Record<Level5, BiText>> = {
  mensch: {
    z: L('Herzmuskelzelle', 'heart muscle cell'),
    g: L('Herzmuskelgewebe', 'heart muscle tissue'),
    o: L('Herz', 'heart'),
    s: L('Kreislaufsystem', 'circulatory system'),
    l: L('Mensch', 'human'),
  },
  pflanze: {
    z: L('Blattzelle', 'leaf cell'),
    g: L('Blattgewebe', 'leaf tissue'),
    o: L('Blatt', 'leaf'),
    s: L('Spross', 'shoot'),
    l: L('Sonnenblume', 'sunflower'),
  },
};
