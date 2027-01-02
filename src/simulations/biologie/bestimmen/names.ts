/** Namen und Texte der Lebewesen, Merkmale, Gruppen und Rangstufen. */
import { L, type BiText } from '../../../sim-core/bio';
import type { Being, Criterion, Kind, Rank, SetId, Thing } from './model';

export const NAMES: Record<Thing | Being | Kind, BiText> = {
  marienkaefer: L('Marienkäfer', 'Ladybird'),
  ameise: L('Ameise', 'Ant'),
  honigbiene: L('Honigbiene', 'Honey bee'),
  schmetterling: L('Tagpfauenauge', 'Peacock butterfly'),
  heuschrecke: L('Heuschrecke', 'Grasshopper'),
  spinne: L('Kreuzspinne', 'Garden spider'),
  schnecke: L('Schnecke', 'Snail'),
  regenwurm: L('Regenwurm', 'Earthworm'),
  eiche: L('Stieleiche', 'English oak'),
  ahorn: L('Spitzahorn', 'Norway maple'),
  kastanie: L('Rosskastanie', 'Horse chestnut'),
  linde: L('Linde', 'Lime tree'),
  birke: L('Hängebirke', 'Silver birch'),
  buche: L('Rotbuche', 'Beech'),
  fichte: L('Fichte', 'Spruce'),
  kiefer: L('Waldkiefer', 'Scots pine'),
  forelle: L('Forelle', 'Trout'),
  hai: L('Hai', 'Shark'),
  grasfrosch: L('Grasfrosch', 'Common frog'),
  zauneidechse: L('Zauneidechse', 'Sand lizard'),
  amsel: L('Amsel', 'Blackbird'),
  singdrossel: L('Singdrossel', 'Song thrush'),
  fledermaus: L('Fledermaus', 'Bat'),
  delfin: L('Delfin', 'Dolphin'),
  katze: L('Hauskatze', 'Cat'),
  hund: L('Hund', 'Dog'),
  loewenzahn: L('Löwenzahn', 'Dandelion'),
  sonnenblume: L('Sonnenblume', 'Sunflower'),
};
export const SETS: Record<SetId, BiText> = { tiere: L('kleine Tiere', 'small animals'), blaetter: L('Blätter von Bäumen', 'tree leaves') };

/** Frage im Schlüssel und Kurzform für den eigenen Baum */
export const QUESTIONS: Record<SetId, Record<string, { q: BiText; short: BiText }>> = {
  tiere: {
    beine: { q: L('Hat es Beine?', 'Does it have legs?'), short: L('Beine', 'legs') },
    haus: { q: L('Trägt es ein Gehäuse?', 'Does it carry a shell?'), short: L('Gehäuse', 'shell') },
    acht: { q: L('Hat es acht Beine?', 'Does it have eight legs?'), short: L('acht Beine', 'eight legs') },
    fluegel: { q: L('Hat es Flügel?', 'Does it have wings?'), short: L('Flügel', 'wings') },
    deckel: { q: L('Liegen harte, gewölbte Deckflügel auf dem Rücken?', 'Are there hard, domed wing cases on its back?'), short: L('harte Deckflügel', 'hard wing cases') },
    sprung: { q: L('Sind die Hinterbeine lange Sprungbeine?', 'Are the hind legs long jumping legs?'), short: L('Sprungbeine', 'jumping legs') },
    schuppen: { q: L('Sind die Flügel groß und voller farbiger Schuppen?', 'Are the wings large and full of coloured scales?'), short: L('Schuppenflügel', 'scaly wings') },
    bunt: { q: L('Ist es auffällig rot gefärbt?', 'Is it strikingly red?'), short: L('rote Farbe', 'red colour') },
  },
  blaetter: {
    nadel: { q: L('Sind die Blätter Nadeln?', 'Are the leaves needles?'), short: L('Nadeln', 'needles') },
    paar: { q: L('Sitzen die Nadeln zu zweit?', 'Do the needles sit in pairs?'), short: L('Nadelpaare', 'paired needles') },
    finger: { q: L('Besteht das Blatt aus mehreren Blättchen an einem Punkt?', 'Is the leaf made of several leaflets at one point?'), short: L('Teilblättchen', 'leaflets') },
    lappen: { q: L('Hat das Blatt große Lappen und Buchten?', 'Does the leaf have large lobes and bays?'), short: L('Lappen', 'lobes') },
    spitz: { q: L('Sind die Lappen spitz?', 'Are the lobes pointed?'), short: L('spitze Lappen', 'pointed lobes') },
    saege: { q: L('Ist der Rand gesägt?', 'Is the edge toothed?'), short: L('gesägter Rand', 'toothed edge') },
    herz: { q: L('Ist das Blatt herzförmig?', 'Is the leaf heart-shaped?'), short: L('Herzform', 'heart shape') },
  },
};

export interface LeafInfo {
  form: BiText;
  rand: BiText;
  sitz: BiText;
  frucht: BiText;
}
export const LEAF_INFO: Record<string, LeafInfo> = {
  eiche: { form: L('gelappt, Lappen rund', 'lobed, lobes round'), rand: L('glatt', 'smooth'), sitz: L('abwechselnd, sehr kurzer Stiel', 'alternate, very short stalk'), frucht: L('Eichel', 'acorn') },
  ahorn: { form: L('gelappt, fünf spitze Lappen', 'lobed, five pointed lobes'), rand: L('glatt zwischen den Spitzen', 'smooth between the points'), sitz: L('zu zweit gegenüber', 'in opposite pairs'), frucht: L('geflügelte Doppelfrucht', 'winged double fruit') },
  kastanie: { form: L('fünf bis sieben Blättchen', 'five to seven leaflets'), rand: L('gesägt', 'toothed'), sitz: L('zu zweit gegenüber', 'in opposite pairs'), frucht: L('Kastanie in Stachelhülle', 'conker in a spiny case') },
  linde: { form: L('herzförmig', 'heart-shaped'), rand: L('gesägt', 'toothed'), sitz: L('abwechselnd, langer Stiel', 'alternate, long stalk'), frucht: L('kleine Nüsse mit Flugblatt', 'small nuts with a wing leaf') },
  birke: { form: L('fast dreieckig', 'almost triangular'), rand: L('doppelt gesägt', 'double-toothed'), sitz: L('abwechselnd, dünner Stiel', 'alternate, thin stalk'), frucht: L('winzige Flügelnüsse', 'tiny winged nuts') },
  buche: { form: L('eiförmig', 'egg-shaped'), rand: L('glatt, leicht gewellt', 'smooth, slightly wavy'), sitz: L('abwechselnd, kurzer Stiel', 'alternate, short stalk'), frucht: L('Buchecker', 'beechnut') },
  fichte: { form: L('kurze, spitze Nadeln', 'short, pointed needles'), rand: L('glatt', 'smooth'), sitz: L('einzeln rund um den Zweig', 'single, all around the twig'), frucht: L('hängende Zapfen', 'hanging cones') },
  kiefer: { form: L('lange Nadeln', 'long needles'), rand: L('glatt', 'smooth'), sitz: L('immer zu zweit', 'always in pairs'), frucht: L('kleine, runde Zapfen', 'small, round cones') },
};

export const CRIT: Record<Criterion, { name: BiText; text: BiText }> = {
  ort: { name: L('Lebensraum', 'Habitat'), text: L('Delfin, Hai und Forelle leben im Wasser. Ihre ähnliche Form ist unabhängig entstanden. Der Delfin atmet Luft und säugt seine Jungen.', 'Dolphin, shark and trout live in water. Their similar shape evolved independently. The dolphin breathes air and feeds its young with milk.') },
  fliegen: { name: L('Fliegen', 'Flying'), text: L('Die Flügel von Biene, Amsel und Fledermaus sind unterschiedlich gebaut. Fliegen zu können macht sie nicht zu nahen Verwandten.', 'The wings of bee, blackbird and bat are built differently. Being able to fly does not make them close relatives.') },
  beine: { name: L('Beine', 'Legs'), text: L('Die Zahl der Beine hilft beim Bestimmen. Aber Regenwurm und Delfin haben beide keine Beine und sind trotzdem nicht näher verwandt.', 'The number of legs helps with identification. But earthworm and dolphin both have no legs and still are not close relatives.') },
  wirbel: { name: L('Wirbelsäule', 'Backbone'), text: L('Alle Wirbeltiere haben gemeinsame Vorfahren. „Wirbellose“ ist dagegen nur ein Sammelname für alle übrigen Tiere.', 'All vertebrates share common ancestors. “Invertebrates”, in contrast, is just a name for all other animals.') },
  verwandt: { name: L('Verwandtschaft', 'Relationship'), text: L('So ordnet die Biologie: nach gemeinsamer Abstammung. Bauplan und DNA zeigen sie. Fledermaus und Delfin sind beide Säugetiere.', 'This is how biology sorts: by common descent. Body plan and DNA reveal it. Bat and dolphin are both mammals.') },
};
export const GROUP_NAMES: Record<string, BiText> = {
  wasser: L('im Wasser', 'in water'),
  beides: L('Wasser und Land', 'water and land'),
  land: L('an Land', 'on land'),
  fliegt: L('kann fliegen', 'can fly'),
  fliegtnicht: L('kann nicht fliegen', 'cannot fly'),
  null: L('keine Beine', 'no legs'),
  zwei: L('zwei Beine', 'two legs'),
  vier: L('vier Beine', 'four legs'),
  sechs: L('sechs Beine', 'six legs'),
  acht: L('acht Beine', 'eight legs'),
  mit: L('mit Wirbelsäule', 'with a backbone'),
  ohne: L('ohne Wirbelsäule', 'without a backbone'),
  glieder: L('Gliederfüßer', 'Arthropods'),
  weich: L('Weichtiere', 'Molluscs'),
  ringel: L('Ringelwürmer', 'Annelids'),
  fische: L('Fische', 'Fish'),
  lurche: L('Amphibien', 'Amphibians'),
  kriech: L('Reptilien', 'Reptiles'),
  voegel: L('Vögel', 'Birds'),
  saeuger: L('Säugetiere', 'Mammals'),
};

export const RANK_NAMES: Record<Rank, BiText> = { reich: L('Reich', 'Kingdom'), stamm: L('Stamm', 'Phylum'), klasse: L('Klasse', 'Class'), ordnung: L('Ordnung', 'Order'), familie: L('Familie', 'Family'), gattung: L('Gattung', 'Genus'), art: L('Art', 'Species') };
export const TAXA: Record<string, BiText> = {
  tiere: L('Tiere', 'Animals'),
  pflanzen: L('Pflanzen', 'Plants'),
  chorda: L('Chordatiere', 'Chordates'),
  glieder: L('Gliederfüßer', 'Arthropods'),
  bedeckt: L('Bedecktsamer', 'Flowering plants'),
  saeuger: L('Säugetiere', 'Mammals'),
  voegel: L('Vögel', 'Birds'),
  strahlen: L('Strahlenflosser', 'Ray-finned fishes'),
  insekten: L('Insekten', 'Insects'),
  zweikeim: L('Zweikeimblättrige', 'Dicots'),
  raub: L('Raubtiere', 'Carnivores'),
  paarhufer: L('Paarhufer und Wale', 'Even-toed ungulates and whales'),
  sperling: L('Sperlingsvögel', 'Perching birds'),
  lachsartige: L('Lachsartige', 'Salmon-like fishes'),
  hautfluegler: L('Hautflügler', 'Bees, wasps and ants'),
  asternartige: L('Asternartige', 'Aster order'),
  katzen: L('Katzen', 'Cats'),
  hunde: L('Hunde', 'Dogs'),
  delfine: L('Delfine', 'Dolphins'),
  drosseln: L('Drosseln', 'Thrushes'),
  lachsfische: L('Lachsfische', 'Salmon family'),
  bienen: L('Echte Bienen', 'Bee family'),
  korb: L('Korbblütler', 'Daisy family'),
  felis: L('Felis', 'Felis'),
  canis: L('Canis', 'Canis'),
  tursiops: L('Tursiops', 'Tursiops'),
  turdus: L('Turdus', 'Turdus'),
  salmo: L('Salmo', 'Salmo'),
  apis: L('Apis', 'Apis'),
  taraxacum: L('Taraxacum', 'Taraxacum'),
  helianthus: L('Helianthus', 'Helianthus'),
  'felis-catus': L('Felis catus', 'Felis catus'),
  'canis-lupus': L('Canis lupus', 'Canis lupus'),
  'tursiops-truncatus': L('Tursiops truncatus', 'Tursiops truncatus'),
  'turdus-merula': L('Turdus merula', 'Turdus merula'),
  'turdus-philomelos': L('Turdus philomelos', 'Turdus philomelos'),
  'salmo-trutta': L('Salmo trutta', 'Salmo trutta'),
  'apis-mellifera': L('Apis mellifera', 'Apis mellifera'),
  'taraxacum-officinale': L('Taraxacum officinale', 'Taraxacum officinale'),
  'helianthus-annuus': L('Helianthus annuus', 'Helianthus annuus'),
};
