/** Namen und Texte „Wirbellose Tiere“. */
import { L, type BiText } from '../../../sim-core/bio';
import type { Animal, Group, Inside, Legged, Organ, Trial } from './model';

export const ANIMAL_NAMES: Record<Animal | 'honigbiene', BiText> = {
  honigbiene: L('Honigbiene', 'Honeybee'),
  weinbergschnecke: L('Weinbergschnecke', 'Roman snail'),
  kreuzspinne: L('Kreuzspinne', 'Garden spider'),
  regenwurm: L('Regenwurm', 'Earthworm'),
  flusskrebs: L('Flusskrebs', 'Crayfish'),
  qualle: L('Ohrenqualle', 'Moon jellyfish'),
  miesmuschel: L('Miesmuschel', 'Blue mussel'),
  seestern: L('Seestern', 'Starfish'),
  hundertfuesser: L('Steinläufer', 'Stone centipede'),
  kellerassel: L('Kellerassel', 'Woodlouse'),
  kalmar: L('Kalmar', 'Squid'),
  koralle: L('Steinkoralle', 'Stony coral'),
  seeigel: L('Seeigel', 'Sea urchin'),
};
export const GROUP_NAMES: Record<Group, BiText> = {
  n: L('Nesseltiere', 'Cnidarians'),
  r: L('Ringelwürmer', 'Ringed worms'),
  w: L('Weichtiere', 'Molluscs'),
  s: L('Spinnentiere', 'Arachnids'),
  k: L('Krebstiere', 'Crustaceans'),
  t: L('Tausendfüßer', 'Myriapods'),
  e: L('Stachelhäuter', 'Echinoderms'),
};
export const GROUP_MARK: Record<Group, BiText> = {
  n: L('Nesselzellen, ein Hohlraum mit nur einer Öffnung', 'stinging cells, one cavity with a single opening'),
  r: L('viele gleiche Körperringe ohne Beine', 'many similar body rings without legs'),
  w: L('weicher Körper mit Fuß und Mantel', 'soft body with foot and mantle'),
  s: L('acht Laufbeine, keine Fühler', 'eight walking legs, no antennae'),
  k: L('Kiemen, zwei Paar Fühler', 'gills, two pairs of antennae'),
  t: L('viele Ringe mit Beinen', 'many rings with legs'),
  e: L('fünfstrahliger Körper aus Kalkplatten', 'five-rayed body with chalky plates'),
};
export const CLUES: Record<Animal, BiText> = {
  weinbergschnecke: L('Weicher Körper, kriecht auf einem Fuß. Der Mantel bildet ein Haus aus Kalk.', 'Soft body, creeps on a foot. The mantle forms a shell of lime.'),
  kreuzspinne: L('Acht Beine, zwei Körperabschnitte, keine Fühler.', 'Eight legs, two body sections, no antennae.'),
  regenwurm: L('Viele gleiche Körperringe mit Borsten, keine Beine.', 'Many similar body rings with bristles, no legs.'),
  flusskrebs: L('Atmet mit Kiemen, zwei Paar Fühler, fester Panzer.', 'Breathes with gills, two pairs of antennae, hard shell.'),
  qualle: L('Besteht fast nur aus Wasser. Fängt Beute mit Nesselzellen.', 'Made almost entirely of water. Catches prey with stinging cells.'),
  miesmuschel: L('Weicher Körper mit Fuß zwischen zwei Schalen aus Kalk.', 'Soft body with a foot between two shells of lime.'),
  seestern: L('Fünf Arme, Platten aus Kalk in der Haut, viele Saugfüßchen.', 'Five arms, plates of lime in the skin, many tube feet.'),
  hundertfuesser: L('Langer Körper aus vielen Ringen, an fast jedem ein Beinpaar.', 'Long body of many rings, a pair of legs on almost every one.'),
  kellerassel: L('Lebt an Land, atmet aber mit Kiemen. Sieben Paar Laufbeine.', 'Lives on land but breathes with gills. Seven pairs of walking legs.'),
  kalmar: L('Weicher Körper mit Mantel. Der Fuß ist zu zehn Fangarmen umgebildet.', 'Soft body with a mantle. The foot has become ten arms.'),
  koralle: L('Viele kleine Polypen mit Nesselzellen auf einem Gerüst aus Kalk.', 'Many small polyps with stinging cells on a skeleton of lime.'),
  seeigel: L('Kugel aus Kalkplatten mit Stacheln, innen fünfstrahlig gebaut.', 'Ball of chalky plates with spines, built in five rays inside.'),
};
export const LEG_TEXT: Record<Legged, BiText> = {
  honigbiene: L('Insekt: sechs Beine an der Brust. Körper aus Kopf, Brust und Hinterleib.', 'Insect: six legs on the thorax. Body of head, thorax and abdomen.'),
  kreuzspinne: L('Spinnentier: acht Laufbeine am Vorderkörper. Keine Fühler, aber kurze Taster neben dem Mund.', 'Arachnid: eight walking legs on the front body. No antennae, but short palps next to the mouth.'),
  flusskrebs: L('Krebstier: zehn Beine, das vorderste Paar trägt große Scheren. Zwei Paar Fühler.', 'Crustacean: ten legs, the front pair carries large claws. Two pairs of antennae.'),
  kellerassel: L('Krebstier an Land: vierzehn gleiche Laufbeine. Das zweite Fühlerpaar ist winzig.', 'Crustacean on land: fourteen similar walking legs. The second pair of antennae is tiny.'),
  hundertfuesser: L('Tausendfüßer: Der erwachsene Steinläufer hat 30 Laufbeine. Hundert sind es hier nicht.', 'Myriapod: the adult stone centipede has 30 walking legs, not a hundred.'),
};
export const ORGAN_NAMES: Record<Organ, BiText> = {
  halt: L('Halt', 'Support'),
  atmung: L('Atmung', 'Breathing'),
  kreislauf: L('Kreislauf', 'Circulation'),
  nerven: L('Nerven', 'Nerves'),
};
export const ORGAN_TEXT: Record<Inside, Record<Organ, BiText>> = {
  regenwurm: {
    halt: L('Kein Skelett. Flüssigkeit in jedem Ring hält den Körper prall, Muskeln drücken darauf.', 'No skeleton. Fluid in every ring keeps the body firm, muscles press on it.'),
    atmung: L('Keine Lunge: Sauerstoff geht durch die feuchte Haut. Trocknet sie aus, erstickt der Wurm.', 'No lungs: oxygen passes through the moist skin. If it dries out, the worm suffocates.'),
    kreislauf: L('Geschlossen: Das Blut bleibt in Gefäßen. Fünf Paar Seitenherzen pumpen mit.', 'Closed: the blood stays in vessels. Five pairs of side hearts help to pump.'),
    nerven: L('Ein Nervenstrang am Bauch mit einem Knoten je Ring, vorn ein kleines Gehirn.', 'A nerve cord along the belly with a knot in each ring, a small brain at the front.'),
  },
  weinbergschnecke: {
    halt: L('Das Haus aus Kalk schützt. Der Fuß ist ein kräftiger Muskel und gleitet auf Schleim.', 'The shell of lime protects. The foot is a strong muscle gliding on slime.'),
    atmung: L('Lunge: eine Höhle unter dem Haus mit vielen Blutgefäßen und einem Atemloch.', 'Lung: a cavity under the shell with many blood vessels and a breathing hole.'),
    kreislauf: L('Offen: Das Herz pumpt Blut in Gefäße, dann fließt es frei zwischen den Organen.', 'Open: the heart pumps blood into vessels, then it flows freely between the organs.'),
    nerven: L('Mehrere Nervenknoten liegen rund um den Schlund. Nerven ziehen in Fuß und Fühler.', 'Several nerve knots lie around the gullet. Nerves run into the foot and tentacles.'),
  },
  kreuzspinne: {
    halt: L('Außenskelett aus Chitin. Es wächst nicht mit, deshalb häutet sich die Spinne.', 'Outer skeleton of chitin. It does not grow, so the spider moults.'),
    atmung: L('Fächerlungen im Hinterleib: dünne Blätter wie in einem Buch, dazu kurze Tracheen.', 'Book lungs in the abdomen: thin leaves as in a book, plus short tracheae.'),
    kreislauf: L('Offen: Ein Schlauchherz liegt oben im Hinterleib und pumpt das Blut nach vorn.', 'Open: a tubular heart lies at the top of the abdomen and pumps the blood forwards.'),
    nerven: L('Die Nervenknoten sind im Vorderkörper zu einer Masse verschmolzen.', 'The nerve knots have merged into one mass in the front body.'),
  },
  flusskrebs: {
    halt: L('Harter Panzer aus Chitin und Kalk. Nach jeder Häutung ist der Krebs kurz weich.', 'Hard shell of chitin and lime. After every moult the crayfish is soft for a while.'),
    atmung: L('Kiemen sitzen unter dem Panzer an den Beinen. Ein Wasserstrom bringt Sauerstoff.', 'Gills sit under the shell at the legs. A stream of water brings oxygen.'),
    kreislauf: L('Offen: Das Herz liegt am Rücken und pumpt das Blut zwischen die Organe.', 'Open: the heart lies at the back and pumps the blood between the organs.'),
    nerven: L('Ein Nervenstrang am Bauch mit Knoten, wie bei Insekten und Regenwurm.', 'A nerve cord with knots along the belly, as in insects and earthworms.'),
  },
};
export const TRIAL_NAMES: Record<Trial, BiText> = {
  feucht: L('feucht / trocken', 'damp / dry'),
  licht: L('dunkel / hell', 'dark / light'),
  gleich: L('beide gleich', 'both the same'),
};
export const SIDES: Record<Trial, [BiText, BiText]> = {
  feucht: [L('feucht', 'damp'), L('trocken', 'dry')],
  licht: [L('dunkel', 'dark'), L('hell', 'light')],
  gleich: [L('links', 'left'), L('rechts', 'right')],
};
export const TRIAL_TEXT: Record<Trial, BiText> = {
  feucht: L('Im Trockenen laufen Asseln viel umher, im Feuchten bleiben sie sitzen. So sammeln sie sich dort, wo ihre Kiemen feucht bleiben.', 'On dry ground woodlice walk about a lot, in the damp they stay put. So they gather where their gills stay moist.'),
  licht: L('Asseln meiden Licht. Unter Steinen und Laub ist es dunkel und meist auch feucht.', 'Woodlice avoid light. Under stones and leaves it is dark and usually damp as well.'),
  gleich: L('Kontrollversuch: Beide Seiten sind gleich. Unterschiede sind hier nur Zufall.', 'Control experiment: both sides are the same. Differences here are only chance.'),
};
