/** Namen und Texte zu Klassen, Tieren und Merkmalen. */
import { L, type BiText } from '../../../sim-core/bio';
import type { Animal, AnyAnimal, Cls, Part, Stage } from './model';

export const CLASS_NAMES: Record<Cls, BiText> = {
  f: L('Fische', 'Fish'),
  a: L('Amphibien', 'Amphibians'),
  r: L('Reptilien', 'Reptiles'),
  v: L('Vögel', 'Birds'),
  s: L('Säugetiere', 'Mammals'),
};
export const ANIMAL_NAMES: Record<AnyAnimal, BiText> = {
  feuersalamander: L('Feuersalamander', 'Fire salamander'),
  ringelnatter: L('Ringelnatter', 'Grass snake'),
  forelle: L('Bachforelle', 'Brown trout'),
  grasfrosch: L('Grasfrosch', 'Common frog'),
  zauneidechse: L('Zauneidechse', 'Sand lizard'),
  amsel: L('Amsel', 'Blackbird'),
  hund: L('Hund', 'Dog'),
  fledermaus: L('Fledermaus', 'Bat'),
  hai: L('Blauhai', 'Blue shark'),
  pinguin: L('Kaiserpinguin', 'Emperor penguin'),
  delfin: L('Delfin', 'Dolphin'),
  strauss: L('Strauß', 'Ostrich'),
  igel: L('Igel', 'Hedgehog'),
  schnabeltier: L('Schnabeltier', 'Platypus'),
};
/** Steckbrief ohne Klassennamen */
export const CLUES: Record<Animal, BiText> = {
  forelle: L('Lebt im Bach, atmet mit Kiemen, hat Schuppen und Flossen.', 'Lives in streams, breathes with gills, has scales and fins.'),
  grasfrosch: L('Feuchte, nackte Haut. Die Jungen leben im Wasser, die Erwachsenen an Land.', 'Moist, bare skin. The young live in water, the adults on land.'),
  zauneidechse: L('Trockene Haut mit Hornschuppen. Atmet mit Lungen, legt Eier in warmen Sand.', 'Dry skin with horny scales. Breathes with lungs, lays eggs in warm sand.'),
  amsel: L('Federn und Schnabel. Brütet Eier mit harter Schale aus.', 'Feathers and a bill. Incubates eggs with a hard shell.'),
  hund: L('Fell. Die Jungen wachsen im Bauch der Mutter und trinken Milch.', 'Fur. The young grow inside the mother and drink milk.'),
  fledermaus: L('Kann fliegen, hat aber Fell. Die Jungen trinken Milch.', 'Can fly, but has fur. The young drink milk.'),
  hai: L('Atmet mit Kiemen. Viele kleine, zahnartige Schuppen bedecken die Haut.', 'Breathes with gills. Many tiny tooth-like scales cover the skin.'),
  pinguin: L('Schwimmt und taucht, kann nicht fliegen. Hat Federn und brütet ein Ei aus.', 'Swims and dives, cannot fly. Has feathers and incubates an egg.'),
  delfin: L('Lebt im Meer, atmet aber mit Lungen. Die Jungen trinken Milch.', 'Lives in the sea, but breathes with lungs. The young drink milk.'),
  strauss: L('Läuft schnell, kann nicht fliegen. Hat Federn und legt Eier mit harter Schale.', 'Runs fast, cannot fly. Has feathers and lays eggs with a hard shell.'),
  igel: L('Stacheln sind umgebaute Haare. Die Jungen trinken Milch.', 'Spines are modified hairs. The young drink milk.'),
  schnabeltier: L('Legt Eier, hat aber Fell. Die Jungen lecken Milch.', 'Lays eggs, but has fur. The young lap milk.'),
};

export const SKIN: Record<Cls, { name: BiText; text: BiText; a: BiText; b: BiText }> = {
  f: { name: L('Schuppen und Schleim', 'Scales and mucus'), text: L('Knochenschuppen liegen wie Dachziegel. Schleim macht die Haut glatt und schützt vor Keimen.', 'Bony scales overlap like roof tiles. Mucus makes the skin smooth and protects against germs.'), a: L('Schuppe', 'scale'), b: L('Schleimschicht', 'mucus layer') },
  a: { name: L('Nackte, feuchte Haut', 'Bare, moist skin'), text: L('Drüsen halten die dünne Haut feucht. Sauerstoff kann hindurch, aber auch viel Wasser geht verloren.', 'Glands keep the thin skin moist. Oxygen can pass through, but much water is lost as well.'), a: L('Schleimdrüse', 'mucus gland'), b: L('dünne Haut', 'thin skin') },
  r: { name: L('Hornschuppen', 'Horny scales'), text: L('Trockene Hornschuppen halten das Wasser im Körper. Die Hornschicht wächst nicht mit, darum häuten sich die Tiere.', 'Dry horny scales keep the water in the body. The horny layer does not grow, so the animals shed their skin.'), a: L('Hornschuppe', 'horny scale'), b: L('weiche Falte', 'soft fold') },
  v: { name: L('Federn', 'Feathers'), text: L('Federn aus Horn halten Luft fest. Das wärmt. Große Federn tragen beim Fliegen. An den Beinen haben Vögel Hornschuppen.', 'Feathers made of horn trap air. This keeps the body warm. Large feathers carry the bird in flight. On their legs birds have horny scales.'), a: L('Schaft', 'shaft'), b: L('Fahne aus Ästen', 'vane made of barbs') },
  s: { name: L('Haare', 'Hair'), text: L('Haare aus Horn halten Luft fest und wärmen. Auch Stacheln sind Haare. Delfine haben fast keine mehr, sie wärmt eine Fettschicht.', 'Hairs made of horn trap air and keep the body warm. Spines are hairs too. Dolphins have almost none, a layer of fat keeps them warm.'), a: L('Haar', 'hair'), b: L('Haarwurzel', 'hair root') },
};
export const BREATH: Record<Cls, { name: BiText; text: BiText; a: BiText; b: BiText }> = {
  f: { name: L('Kiemen', 'Gills'), text: L('Wasser strömt durch das Maul an den Kiemen vorbei. Dort gelangt der gelöste Sauerstoff ins Blut.', 'Water flows through the mouth past the gills. There the dissolved oxygen passes into the blood.'), a: L('Kiemenblättchen', 'gill filaments'), b: L('Wasser', 'water') },
  a: { name: L('Lunge und Haut', 'Lungs and skin'), text: L('Die Lungen sind einfache Säcke. Ein großer Teil des Sauerstoffs kommt durch die feuchte Haut. Kaulquappen atmen mit Kiemen.', 'The lungs are simple sacs. A large part of the oxygen comes through the moist skin. Tadpoles breathe with gills.'), a: L('einfache Lunge', 'simple lung'), b: L('durch die Haut', 'through the skin') },
  r: { name: L('Lunge mit Falten', 'Lungs with folds'), text: L('Falten vergrößern die innere Oberfläche der Lunge. Die trockene Haut lässt kaum Sauerstoff durch.', 'Folds enlarge the inner surface of the lungs. The dry skin lets hardly any oxygen through.'), a: L('Falten', 'folds'), b: L('Luftröhre', 'windpipe') },
  v: { name: L('Lunge mit Luftsäcken', 'Lungs with air sacs'), text: L('Luftsäcke pumpen die Luft in einer Richtung durch die Lunge. So kommt beim Ein- und Ausatmen frische Luft an.', 'Air sacs pump the air through the lungs in one direction. So fresh air arrives when breathing in and out.'), a: L('Lunge', 'lung'), b: L('Luftsack', 'air sac') },
  s: { name: L('Lunge mit Bläschen', 'Lungs with alveoli'), text: L('Viele kleine Lungenbläschen ergeben eine sehr große innere Oberfläche. Auch Delfine müssen zum Atmen auftauchen.', 'Many tiny alveoli give a very large inner surface. Dolphins too have to surface to breathe.'), a: L('Lungenbläschen', 'alveoli'), b: L('Luftröhre', 'windpipe') },
};
export const YOUNG: Record<Cls, { name: BiText; text: BiText; count: BiText }> = {
  f: { name: L('Laich im Wasser', 'Spawn in the water'), text: L('Das Weibchen legt die Eier in eine Kiesgrube. Das Männchen befruchtet sie im Wasser. Niemand bewacht sie.', 'The female lays the eggs in a hollow in the gravel. The male fertilises them in the water. Nobody guards them.'), count: L('Bachforelle: etwa 1500 Eier', 'Brown trout: about 1500 eggs') },
  a: { name: L('Laich mit Gallerte', 'Spawn with jelly'), text: L('Der Laich schwimmt im Teich. Eine Hülle aus Gallerte schützt ihn. Die Eier werden im Wasser befruchtet.', 'The spawn floats in the pond. A coat of jelly protects it. The eggs are fertilised in the water.'), count: L('Grasfrosch: etwa 2000 Eier', 'Common frog: about 2000 eggs') },
  r: { name: L('Eier im warmen Sand', 'Eggs in warm sand'), text: L('Die Eier werden im Körper befruchtet. Eine weiche, zähe Schale schützt sie an Land. Die Sonne wärmt sie.', 'The eggs are fertilised inside the body. A soft, tough shell protects them on land. The sun warms them.'), count: L('Zauneidechse: etwa 8 Eier', 'Sand lizard: about 8 eggs') },
  v: { name: L('Eier im Nest', 'Eggs in the nest'), text: L('Die Eier haben eine harte Kalkschale. Die Eltern wärmen sie etwa zwei Wochen und füttern dann die Jungen.', 'The eggs have a hard chalky shell. The parents keep them warm for about two weeks and then feed the young.'), count: L('Amsel: etwa 4 Eier', 'Blackbird: about 4 eggs') },
  s: { name: L('Lebende Junge und Milch', 'Live young and milk'), text: L('Die Jungen wachsen im Körper der Mutter. Nach der Geburt trinken sie Milch. Nur wenige Säugetiere legen Eier.', 'The young grow inside the mother’s body. After birth they drink milk. Only a few mammals lay eggs.'), count: L('Igel: etwa 5 Junge', 'Hedgehog: about 5 young') },
};
export const PART_NAMES: Record<Part, BiText> = {
  aussen: L('Außenkiemen', 'outer gills'),
  innen: L('innere Kiemen', 'inner gills'),
  hinten: L('Hinterbeine', 'hind legs'),
  vorn: L('Vorderbeine', 'front legs'),
  lunge: L('Lunge', 'lungs'),
  schwanz: L('Schwanz', 'tail'),
};
export const STAGES: Record<Stage, { name: BiText; text: BiText }> = {
  laich: { name: L('Laich', 'Spawn'), text: L('Im Ei wächst der Keim heran. Dotter liefert die Nährstoffe.', 'The embryo grows in the egg. Yolk provides the nutrients.') },
  aussen: { name: L('Kaulquappe mit Außenkiemen', 'Tadpole with outer gills'), text: L('Kleine Büschel am Kopf nehmen Sauerstoff aus dem Wasser auf.', 'Small tufts on the head take up oxygen from the water.') },
  innen: { name: L('Kaulquappe', 'Tadpole'), text: L('Haut wächst über die Kiemen. Die Kaulquappe schabt Algen ab und schwimmt mit dem Ruderschwanz.', 'Skin grows over the gills. The tadpole scrapes off algae and swims with its tail.') },
  hinten: { name: L('Hinterbeine wachsen', 'Hind legs grow'), text: L('Zuerst kommen die Hinterbeine. Innen entstehen schon die Lungen.', 'The hind legs come first. Inside, the lungs are already forming.') },
  vorn: { name: L('Vorderbeine, Schwanz schrumpft', 'Front legs, tail shrinks'), text: L('Lunge und Haut übernehmen die Atmung, die Kiemen verschwinden. Der Körper baut den Schwanz ab und nutzt seine Stoffe.', 'Lungs and skin take over breathing, the gills disappear. The body breaks down the tail and uses its substances.') },
  frosch: { name: L('Junger Frosch', 'Young frog'), text: L('Der kleine Frosch geht an Land und frisst Insekten. Diese Verwandlung heißt Metamorphose.', 'The little frog goes on land and eats insects. This change is called metamorphosis.') },
};
