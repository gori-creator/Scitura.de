/** Namen und kurze Sätze zu Sinnen, Stellen, Proben, Täuschungen und Tieren. */
import { L, type BiText } from '../../../sim-core/bio';
import type { Animal, Illusion, Probe, Sense, Site, Taste } from './model';

export const SENSE: Record<Sense, { name: BiText; stim: BiText; organ: BiText; cells: BiText; cellsShort: BiText; result: BiText; pic: string }> = {
  sehen: { name: L('Sehen', 'Sight'), stim: L('Licht', 'light'), organ: L('Auge', 'eye'), cells: L('Stäbchen und Zapfen in der Netzhaut', 'rods and cones in the retina'), cellsShort: L('Stäbchen und Zapfen', 'rods and cones'), result: L('Ich sehe eine Zitrone.', 'I see a lemon.'), pic: 'zitrone' },
  hoeren: { name: L('Hören', 'Hearing'), stim: L('Schall', 'sound'), organ: L('Ohr', 'ear'), cells: L('Haarzellen in der Hörschnecke', 'hair cells in the cochlea'), cellsShort: L('Haarzellen', 'hair cells'), result: L('Ich höre ein Bellen.', 'I hear a bark.'), pic: 'hund' },
  riechen: { name: L('Riechen', 'Smell'), stim: L('Duftstoffe', 'scent molecules'), organ: L('Nase', 'nose'), cells: L('Riechzellen in der Riechschleimhaut', 'olfactory cells in the nasal lining'), cellsShort: L('Riechzellen', 'olfactory cells'), result: L('Ich rieche Parfüm.', 'I smell perfume.'), pic: 'parfuemflakon' },
  schmecken: { name: L('Schmecken', 'Taste'), stim: L('gelöste Stoffe', 'dissolved substances'), organ: L('Zunge', 'tongue'), cells: L('Sinneszellen in den Geschmacksknospen', 'sensory cells in the taste buds'), cellsShort: L('Geschmackszellen', 'taste cells'), result: L('Das schmeckt süß.', 'That tastes sweet.'), pic: 'zucker' },
  tasten: { name: L('Tasten', 'Touch'), stim: L('Druck', 'pressure'), organ: L('Haut', 'skin'), cells: L('Tastkörperchen in der Haut', 'touch receptors in the skin'), cellsShort: L('Tastkörperchen', 'touch receptors'), result: L('Das fühlt sich rau an.', 'That feels rough.'), pic: 'sandpapier' },
  temperatur: { name: L('Temperatur', 'Temperature'), stim: L('Wärme oder Kälte', 'warmth or cold'), organ: L('Haut', 'skin'), cells: L('Wärme- und Kältefühler in der Haut', 'warm and cold receptors in the skin'), cellsShort: L('Wärme-/Kältefühler', 'warm/cold receptors'), result: L('Das ist kalt.', 'That is cold.'), pic: 'eiswuerfel' },
};

export const SITE: Record<Site, BiText> = {
  finger: L('Fingerkuppe', 'Fingertip'),
  hand: L('Handfläche', 'Palm'),
  arm: L('Unterarm', 'Forearm'),
  ruecken: L('Rücken', 'Back'),
};

export const TASTE: Record<Taste, BiText> = { suess: L('süß', 'sweet'), sauer: L('sauer', 'sour'), salzig: L('salzig', 'salty'), bitter: L('bitter', 'bitter'), umami: L('umami', 'umami') };

export const PROBE_NAME: Record<Probe, { name: BiText; pic: string }> = {
  zucker: { name: L('Zucker', 'Sugar'), pic: 'zucker' },
  zitrone: { name: L('Zitrone', 'Lemon'), pic: 'zitrone' },
  salz: { name: L('Salz', 'Salt'), pic: 'kochsalz' },
  kaffee: { name: L('Kaffee', 'Coffee'), pic: 'kaffee' },
  kaese: { name: L('Reifer Käse', 'Ripe cheese'), pic: 'kaese' },
  minze: { name: L('Minze', 'Mint'), pic: 'minze' },
  chili: { name: L('Chili', 'Chilli'), pic: 'chili' },
};

export const ILLUSION: Record<Illusion, { name: BiText; ask: BiText; truth: BiText; help: BiText }> = {
  lyer: { name: L('Pfeilstrecken', 'Arrow lines'), ask: L('Welche Strecke ist länger?', 'Which line is longer?'), truth: L('Beide Strecken sind genau gleich lang. Die Pfeile an den Enden verändern nur den Eindruck.', 'Both lines have exactly the same length. The arrow ends only change the impression.'), help: L('Lineal auflegen', 'Use a ruler') },
  grau: { name: L('Grau auf Grau', 'Grey on grey'), ask: L('Welches Quadrat ist heller?', 'Which square is lighter?'), truth: L('Beide Quadrate haben denselben Grauton. Wir vergleichen mit der Umgebung.', 'Both squares have the same grey. We compare with the surroundings.'), help: L('Blende auflegen', 'Use a mask') },
  kreise: { name: L('Kreise im Ring', 'Circles in rings'), ask: L('Welcher Kreis in der Mitte ist größer?', 'Which centre circle is bigger?'), truth: L('Beide Kreise in der Mitte sind gleich groß. Die Nachbarn verändern den Eindruck.', 'Both centre circles are the same size. The neighbours change the impression.'), help: L('Lineal auflegen', 'Use a ruler') },
};

export const ANIMAL: Record<Animal, { name: BiText; pic: string; sense: BiText; how: BiText }> = {
  fledermaus: { name: L('Fledermaus', 'Bat'), pic: 'fledermaus', sense: L('Echoortung', 'echolocation'), how: L('Sie ruft sehr hohe Töne und hört das Echo. Die Laute sind für uns zu hoch (je nach Art etwa 20 bis 120 kHz).', 'It calls very high tones and listens to the echo. The calls are too high for us (about 20 to 120 kHz, depending on the species).') },
  hai: { name: L('Hai', 'Shark'), pic: 'hai', sense: L('elektrische Felder', 'electric fields'), how: L('Kleine Poren an der Schnauze nehmen sehr schwache elektrische Felder wahr. So findet er sogar Beute, die im Sand liegt.', 'Small pores on the snout detect very weak electric fields. So it even finds prey hidden in the sand.') },
  eule: { name: L('Waldkauz', 'Tawny owl'), pic: 'waldkauz', sense: L('Hören und Sehen in der Nacht', 'hearing and seeing at night'), how: L('Die Ohröffnungen sitzen unterschiedlich hoch. So ortet er ein Rascheln genau. Die großen Augen nutzen wenig Licht gut.', 'The ear openings sit at different heights. So it locates a rustle precisely. The big eyes make good use of little light.') },
  hund: { name: L('Hund', 'Dog'), pic: 'hund', sense: L('feiner Geruch', 'keen sense of smell'), how: L('Er hat etwa 200 Millionen Riechzellen, ein Mensch etwa 5 bis 10 Millionen. Er folgt einer Duftspur.', 'It has about 200 million olfactory cells, a human about 5 to 10 million. It follows a scent trail.') },
  biene: { name: L('Honigbiene', 'Honeybee'), pic: 'honigbiene', sense: L('ultraviolettes Licht', 'ultraviolet light'), how: L('Sie sieht UV-Licht, aber kaum Rot. Viele Blüten haben UV-Muster, die zum Nektar führen.', 'It sees UV light but hardly any red. Many flowers have UV patterns that lead to the nectar.') },
  schlange: { name: L('Klapperschlange', 'Rattlesnake'), pic: 'klapperschlange', sense: L('Wärmestrahlung', 'heat radiation'), how: L('Zwei Gruben zwischen Auge und Nasenloch nehmen Wärmestrahlung wahr. So findet sie warme Tiere auch im Dunkeln.', 'Two pits between eye and nostril detect heat radiation. So it finds warm animals even in the dark.') },
};
