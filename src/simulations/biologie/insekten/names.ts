/** Namen und Texte „Insekten“. */
import { L, type BiText } from '../../../sim-core/bio';
import type { Animal, Caste, Eater, Job, Order, Part, Species, StageKey, System } from './model';

export const ANIMAL_NAMES: Record<Animal, BiText> = {
  honigbiene: L('Honigbiene', 'Honeybee'),
  marienkaefer: L('Marienkäfer', 'Ladybird'),
  tagpfauenauge: L('Tagpfauenauge', 'Peacock butterfly'),
  stubenfliege: L('Stubenfliege', 'Housefly'),
  heuschrecke: L('Grashüpfer', 'Grasshopper'),
  libelle: L('Libelle', 'Dragonfly'),
  spinne: L('Kreuzspinne', 'Garden spider'),
  hummel: L('Hummel', 'Bumblebee'),
  maikaefer: L('Maikäfer', 'Cockchafer'),
  stechmuecke: L('Stechmücke', 'Mosquito'),
  ameise: L('Ameise', 'Ant'),
  wespe: L('Wespe', 'Wasp'),
};
export const ORDER_NAMES: Record<Order, BiText> = {
  h: L('Hautflügler', 'Bees & ants'),
  k: L('Käfer', 'Beetles'),
  s: L('Schmetterlinge', 'Butterflies'),
  z: L('Zweiflügler', 'True flies'),
  g: L('Heuschrecken', 'Grasshoppers'),
  l: L('Libellen', 'Dragonflies'),
  n: L('kein Insekt', 'not an insect'),
};
/** Merkmale, an denen man die Ordnung erkennt */
export const CLUES: Record<Animal, BiText> = {
  honigbiene: L('Vier durchsichtige Flügel, Vorder- und Hinterflügel sind verhakt. Schmale Taille.', 'Four clear wings, front and hind wings hooked together. Narrow waist.'),
  marienkaefer: L('Harte Deckflügel schützen die zarten Hinterflügel. Kauende Mundwerkzeuge.', 'Hard wing cases protect the delicate hind wings. Chewing mouthparts.'),
  tagpfauenauge: L('Vier große Flügel mit farbigen Schuppen, langer Saugrüssel.', 'Four large wings with coloured scales, long proboscis.'),
  stubenfliege: L('Nur zwei Flügel. Die Hinterflügel sind zu kleinen Schwingkölbchen geworden.', 'Only two wings. The hind wings have become small halteres.'),
  heuschrecke: L('Kräftige Sprungbeine hinten, kauende Mundwerkzeuge, gerade Flügel.', 'Strong jumping hind legs, chewing mouthparts, straight wings.'),
  libelle: L('Vier lange Flügel, die einzeln schlagen, sehr große Augen, langer Hinterleib.', 'Four long wings that beat separately, very large eyes, long abdomen.'),
  spinne: L('Acht Beine, zwei Körperabschnitte, keine Fühler, keine Flügel.', 'Eight legs, two body sections, no antennae, no wings.'),
  hummel: L('Dicht behaart, vier durchsichtige Flügel, Vorder- und Hinterflügel sind verhakt.', 'Densely hairy, four clear wings, front and hind wings hooked together.'),
  maikaefer: L('Braune, harte Deckflügel über zarten Hinterflügeln. Fühler wie kleine Fächer.', 'Brown, hard wing cases above delicate hind wings. Antennae like small fans.'),
  stechmuecke: L('Nur zwei Flügel, dahinter Schwingkölbchen. Langer Stechrüssel.', 'Only two wings, halteres behind them. Long piercing proboscis.'),
  ameise: L('Sehr schmale Taille. Arbeiterinnen haben keine Flügel, junge Königinnen vier durchsichtige.', 'Very narrow waist. Workers have no wings, young queens have four clear ones.'),
  wespe: L('Vier durchsichtige Flügel, verhakt. Schmale Taille, Weibchen mit Stachel.', 'Four clear wings, hooked together. Narrow waist, females with a sting.'),
};
export const PART_NAMES: Record<Part, BiText> = {
  kopf: L('Kopf', 'Head'),
  brust: L('Brust', 'Thorax'),
  hinterleib: L('Hinterleib', 'Abdomen'),
  beine: L('6 Beine', '6 legs'),
  fluegel: L('Flügel', 'Wings'),
  fuehler: L('Fühler', 'Antennae'),
};
export const PART_TEXT: Record<Part, BiText> = {
  kopf: L('Am Kopf sitzen zwei große Facettenaugen, drei kleine Punktaugen, zwei Fühler und die Mundwerkzeuge.', 'The head carries two large compound eyes, three small simple eyes, two antennae and the mouthparts.'),
  brust: L('Die Brust besteht aus drei Ringen und ist voller Muskeln. Alle Beine und Flügel sitzen hier.', 'The thorax consists of three rings and is full of muscles. All legs and wings are attached here.'),
  hinterleib: L('Der Hinterleib besteht aus beweglichen Ringen. Darin liegen Darm, Herz und Geschlechtsorgane.', 'The abdomen consists of movable rings. It contains the gut, the heart and the reproductive organs.'),
  beine: L('Drei Beinpaare, ein Paar je Brustring. Jedes Bein hat Gelenke. Daran erkennst du Insekten am sichersten.', 'Three pairs of legs, one pair per thorax ring. Each leg has joints. This is the surest way to recognise insects.'),
  fluegel: L('Meist vier Flügel, bei Fliegen und Mücken nur zwei. Manche Insekten haben gar keine.', 'Usually four wings, only two in flies and mosquitoes. Some insects have none at all.'),
  fuehler: L('Mit den Fühlern tasten und riechen Insekten. Sie haben immer genau zwei.', 'Insects touch and smell with their antennae. They always have exactly two.'),
};
export const STAGE_NAMES: Record<StageKey, BiText> = { ei: L('Ei', 'Egg'), larve: L('Larve', 'Larva'), puppe: L('Puppe', 'Pupa'), adult: L('erwachsenes Tier', 'Adult') };
/** Larven ohne Puppenstufe heißen im Englischen „nymph“ */
export const stageName = (s: Species, k: StageKey): BiText => (s === 'schrecke' && k === 'larve' ? L('Larve', 'Nymph') : STAGE_NAMES[k]);
export const SPECIES_NAMES: Record<Species, BiText> = { falter: L('Tagpfauenauge', 'Peacock butterfly'), schrecke: L('Grashüpfer', 'Grasshopper') };
export const STAGE_TEXT: Record<Species, Partial<Record<StageKey, BiText>>> = {
  falter: {
    ei: L('Das Weibchen klebt viele Eier an die Unterseite eines Brennnesselblatts.', 'The female sticks many eggs to the underside of a nettle leaf.'),
    larve: L('Die Raupe frisst fast ohne Pause und häutet sich mehrmals. Sie sieht ganz anders aus als der Falter.', 'The caterpillar eats almost without a break and moults several times. It looks quite different from the butterfly.'),
    puppe: L('Die Puppe frisst nicht. In ihr wird der Körper umgebaut, Flügel und Rüssel entstehen.', 'The pupa does not eat. Inside it the body is rebuilt, and wings and proboscis form.'),
    adult: L('Der Falter pumpt seine Flügel auf und fliegt los. Er trinkt Nektar und wächst nicht mehr.', 'The butterfly pumps up its wings and flies off. It drinks nectar and no longer grows.'),
  },
  schrecke: {
    larve: L('Die Larve sieht dem erwachsenen Tier schon ähnlich. Die Flügel sind noch kurz. Eine Puppe gibt es nicht.', 'The nymph (larva) already resembles the adult. Its wings are still short. There is no pupa.'),
    adult: L('Nach der letzten Häutung sind die Flügel fertig. Das Tier wächst nicht mehr. Die Eier überwintern im Boden.', 'After the last moult the wings are complete. The animal no longer grows. The eggs spend the winter in the soil.'),
  },
};
export const MOUTH: Record<Eater, { name: BiText; text: BiText; a: BiText; b: BiText }> = {
  heuschrecke: { name: L('kauend', 'chewing'), text: L('Zwei harte Oberkiefer bewegen sich seitwärts wie eine Zange und schneiden Blätter.', 'Two hard mandibles move sideways like pliers and cut leaves.'), a: L('Oberkiefer', 'mandible'), b: L('Blatt', 'leaf') },
  honigbiene: { name: L('leckend-saugend', 'lapping and sucking'), text: L('Die behaarte Zunge leckt Nektar auf. Andere Mundteile legen sich als Röhre darum.', 'The hairy tongue laps up nectar. Other mouthparts form a tube around it.'), a: L('Zunge in der Röhre', 'tongue in its tube'), b: L('Nektar', 'nectar') },
  tagpfauenauge: { name: L('saugend', 'sucking'), text: L('Der Rüssel ist ein langes Röhrchen. In Ruhe liegt er aufgerollt unter dem Kopf.', 'The proboscis is a long tube. At rest it lies coiled under the head.'), a: L('Saugrüssel', 'proboscis'), b: L('Nektar', 'nectar') },
  stechmuecke: { name: L('stechend-saugend', 'piercing and sucking'), text: L('Feine Stechborsten durchbohren die Haut. Nur Weibchen saugen Blut, sie brauchen es für ihre Eier.', 'Fine stylets pierce the skin. Only females suck blood, they need it for their eggs.'), a: L('Stechborsten', 'stylets'), b: L('Blutgefäß', 'blood vessel') },
  stubenfliege: { name: L('tupfend-leckend', 'sponging'), text: L('Der Rüssel endet in einem weichen Kissen. Speichel löst feste Nahrung, dann wird sie aufgetupft.', 'The proboscis ends in a soft pad. Saliva dissolves solid food, then it is sponged up.'), a: L('Tupfkissen', 'sponging pad'), b: L('Zucker, vom Speichel gelöst', 'sugar dissolved by saliva') },
};
export const SYSTEM_NAMES: Record<System, BiText> = { tracheen: L('Atmung', 'Breathing'), kreislauf: L('Kreislauf', 'Circulation'), nerven: L('Nerven', 'Nerves'), darm: L('Darm', 'Gut') };
export const SYSTEM_TEXT: Record<System, { title: BiText; text: BiText; us: BiText; a: BiText; b: BiText }> = {
  tracheen: { title: L('Tracheen: Luft bis zu den Zellen', 'Tracheae: air right to the cells'), text: L('Luft strömt durch kleine Öffnungen an den Seiten in verzweigte Röhren. Sie bringen Sauerstoff direkt zu den Zellen, ganz ohne Blut.', 'Air flows through small openings at the sides into branching tubes. They carry oxygen directly to the cells, entirely without blood.'), us: L('Lunge, und das Blut verteilt den Sauerstoff', 'lungs, and the blood distributes the oxygen'), a: L('Atemöffnung', 'spiracle'), b: L('Trachee', 'trachea') },
  kreislauf: { title: L('Offener Blutkreislauf', 'Open circulation'), text: L('Ein schlauchförmiges Herz am Rücken pumpt das Blut nach vorn. Dort fließt es frei zwischen den Organen zurück. Es bringt Nährstoffe, kaum Sauerstoff.', 'A tube-shaped heart along the back pumps the blood forwards. From there it flows freely back between the organs. It carries nutrients, hardly any oxygen.'), us: L('geschlossen, das Blut bleibt in Adern', 'closed, the blood stays in vessels'), a: L('Herzschlauch am Rücken', 'heart tube along the back'), b: L('Blut frei im Körper', 'blood free in the body') },
  nerven: { title: L('Strickleiter-Nervensystem', 'Ladder-like nervous system'), text: L('Zwei Nervenstränge laufen am Bauch entlang. In den Ringen sind sie durch Knoten verbunden. Von oben sieht das aus wie eine Strickleiter.', 'Two nerve cords run along the belly. In the rings they are connected by knots. From above this looks like a rope ladder.'), us: L('Rückenmark im Rücken', 'spinal cord in the back'), a: L('Gehirn', 'brain'), b: L('Nervenknoten am Bauch', 'nerve knot on the belly side') },
  darm: { title: L('Verdauung', 'Digestion'), text: L('Die Nahrung wandert vom Mund durch Kropf und Mitteldarm. Feine Schläuche entziehen dem Blut Abfallstoffe und leiten sie in den Enddarm.', 'Food moves from the mouth through crop and midgut. Fine tubules take waste from the blood and pass it into the hindgut.'), us: L('Magen und Darm, Nieren für den Harn', 'stomach and gut, kidneys for urine'), a: L('Kropf', 'crop'), b: L('Ausscheidungsschläuche', 'excretory tubules') },
};
export const JOB_NAMES: Record<Job, BiText> = { putzen: L('Zellen putzen', 'Cleaning cells'), fuettern: L('Larven füttern', 'Feeding larvae'), bauen: L('Waben bauen', 'Building comb'), wachen: L('Eingang bewachen', 'Guarding the entrance'), sammeln: L('Nektar und Pollen sammeln', 'Collecting nectar and pollen') };
export const JOB_TEXT: Record<Job, BiText> = {
  putzen: L('Junge Bienen säubern leere Zellen. Erst dann legt die Königin dort ein Ei hinein.', 'Young bees clean empty cells. Only then does the queen lay an egg there.'),
  fuettern: L('Drüsen im Kopf bilden jetzt Futtersaft. Die Biene versorgt die weißen Larven in den Zellen.', 'Glands in the head now make brood food. The bee feeds the white larvae in the cells.'),
  bauen: L('Aus Drüsen am Bauch treten Wachsplättchen aus. Daraus entstehen sechseckige Zellen.', 'Small wax plates come out of glands on the belly. Six-sided cells are made from them.'),
  wachen: L('Am Flugloch prüft die Biene den Geruch. Fremde werden vertrieben.', 'At the entrance the bee checks the smell. Strangers are driven away.'),
  sammeln: L('Draußen sammelt sie Nektar und Pollen und bestäubt dabei Blüten. Im Sommer lebt sie nur etwa sechs Wochen.', 'Outside it collects nectar and pollen and pollinates flowers. In summer it lives for only about six weeks.'),
};
export const CASTE_NAMES: Record<Caste, BiText> = { arbeiterin: L('Arbeiterin', 'Worker'), koenigin: L('Königin', 'Queen'), drohn: L('Drohn', 'Drone') };
export const CASTE_TEXT: Record<Caste, { n: BiText; life: BiText; what: BiText }> = {
  arbeiterin: { n: L('bis etwa 50 000', 'up to about 50,000'), life: L('im Sommer etwa 6 Wochen', 'about 6 weeks in summer'), what: L('alle Arbeiten im Stock', 'all work in the hive') },
  koenigin: { n: L('eine', 'one'), life: L('mehrere Jahre', 'several years'), what: L('legt alle Eier', 'lays all the eggs') },
  drohn: { n: L('einige Hundert', 'a few hundred'), life: L('einige Wochen', 'a few weeks'), what: L('Paarung mit Königinnen', 'mating with queens') },
};
