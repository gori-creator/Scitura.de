/** Namen und Texte „Wurzel, Spross, Blatt“. */
import { L, type BiText, type SortItem } from '../../../sim-core/bio';
import type { Cut, Lost } from './model';

export const LOST_NAMES: Record<Lost, BiText> = { keins: L('gesund', 'healthy'), wurzel: L('ohne Wurzel', 'no root'), spross: L('Stängel durchtrennt', 'stem cut'), blatt: L('ohne Blätter', 'no leaves') };
export const LOST_WHY: Record<Lost, BiText> = {
  keins: L('Wurzel, Stängel und Blätter arbeiten zusammen. Nimm der Pflanze rechts ein Organ weg.', 'Root, stem and leaves work together. Take an organ away from the plant on the right.'),
  wurzel: L('Die Wurzel nimmt Wasser und Mineralstoffe auf und hält die Pflanze fest. Ohne sie welkt die Pflanze.', 'The root takes up water and minerals and holds the plant in place. Without it the plant wilts.'),
  spross: L('Im Stängel laufen die Leitungen: Wasser nach oben, Zucker auch zur Wurzel. Darüber welkt alles.', 'The pipes run in the stem: water upwards, sugar also to the root. Everything above wilts.'),
  blatt: L('Blätter stellen mit Licht Zucker her und ziehen Wasser nach. Ohne sie hungert die Pflanze und wächst nicht.', 'Leaves make sugar using light and draw up water. Without them the plant starves and does not grow.'),
};

export const CUT_NAMES: Record<Cut, BiText> = { wurzel: L('Wurzel', 'Root'), spross: L('Stängel', 'Stem'), blatt: L('Blatt', 'Leaf'), baum: L('Baumstamm', 'Tree trunk') };
export interface Part {
  name: BiText;
  job: BiText;
  color: string;
}
const p = (de: string, en: string, jde: string, jen: string, color: string): Part => ({ name: L(de, en), job: L(jde, jen), color });
const WOOD = p('Holzteil', 'Xylem', 'Leitet Wasser und Mineralstoffe nach oben. Die Röhren bestehen aus toten Zellen.', 'Carries water and minerals upwards. The tubes consist of dead cells.', '#3b82d6');
const SIEVE = p('Siebteil', 'Phloem', 'Leitet Zucker aus den Blättern dorthin, wo er gebraucht wird, auch nach unten.', 'Carries sugar from the leaves to where it is needed, downwards too.', '#e08a2c');
/** Teile von außen nach innen; die Zeichnung benutzt dieselbe Reihenfolge */
export const PARTS: Record<Cut, readonly Part[]> = {
  wurzel: [
    p('Wurzelhaar', 'Root hair', 'Vergrößert die Oberfläche und nimmt Wasser aus dem Boden auf.', 'Enlarges the surface and takes up water from the soil.', '#d9c9a0'),
    p('Rinde', 'Cortex', 'Lässt das Wasser nach innen und speichert Stärke.', 'Lets water through to the centre and stores starch.', '#e9dcb4'),
    p('Endodermis', 'Endodermis', 'Die innerste Schicht der Rinde. Sie kontrolliert, was in die Leitungen kommt.', 'The innermost layer of the cortex. It controls what enters the pipes.', '#a8824e'),
    SIEVE,
    WOOD,
  ],
  spross: [
    p('Abschlussgewebe', 'Epidermis', 'Schützt vor Austrocknen und Verletzung.', 'Protects against drying out and injury.', '#5f9a46'),
    p('Rinde', 'Cortex', 'Gibt Halt. Bei grünen Stängeln betreibt sie Fotosynthese.', 'Gives support. In green stems it photosynthesises.', '#a9cf86'),
    SIEVE,
    p('Kambium', 'Cambium', 'Bildet ständig neue Zellen. Dadurch wird der Stängel dicker.', 'Keeps producing new cells. This makes the stem thicker.', '#c94a6a'),
    WOOD,
    p('Mark', 'Pith', 'Füllt die Mitte und speichert Stoffe.', 'Fills the centre and stores substances.', '#e6edc8'),
  ],
  blatt: [
    p('Haut mit Wachsschicht', 'Skin with wax layer', 'Lässt Licht durch und hält Wasser im Blatt.', 'Lets light through and keeps water in the leaf.', '#dfeec0'),
    p('Palisadengewebe', 'Palisade tissue', 'Dicht stehende Zellen mit vielen Chloroplasten. Hier läuft die meiste Fotosynthese.', 'Tightly packed cells with many chloroplasts. Most photosynthesis happens here.', '#4f9a3c'),
    p('Schwammgewebe', 'Spongy tissue', 'Lockere Zellen mit Lufträumen. Hier verteilen sich Kohlenstoffdioxid und Wasserdampf.', 'Loose cells with air spaces. Carbon dioxide and water vapour spread here.', '#8cc26a'),
    p('Blattader', 'Leaf vein', 'Bringt Wasser und holt Zucker ab.', 'Brings water and takes sugar away.', '#3b82d6'),
    p('Spaltöffnung', 'Stoma', 'Lässt Kohlenstoffdioxid hinein und Wasserdampf hinaus. Die Pflanze kann sie schließen.', 'Lets carbon dioxide in and water vapour out. The plant can close it.', '#2f7d4a'),
  ],
  baum: [
    p('Borke', 'Bark', 'Tote Schicht außen. Sie schützt vor Hitze, Frost und Tieren.', 'Dead outer layer. It protects against heat, frost and animals.', '#6b4a30'),
    p('Bast', 'Bast (phloem)', 'Der lebende Siebteil. Er leitet Zucker.', 'The living phloem. It carries sugar.', '#e08a2c'),
    p('Kambium', 'Cambium', 'Eine hauchdünne Schicht. Sie bildet nach innen Holz und nach außen Bast.', 'A wafer-thin layer. It forms wood inwards and bast outwards.', '#c94a6a'),
    p('Holz mit Jahresringen', 'Wood with annual rings', 'Helles Holz wächst im Frühling, dunkles im Sommer. Ein heller und ein dunkler Streifen sind ein Jahr.', 'Light wood grows in spring, dark wood in summer. One light and one dark stripe make one year.', '#3b82d6'),
  ],
};

const it = (pic: string, group: string, de: string, en: string, cde: string, cen: string): SortItem => ({ pic, group, name: L(de, en), clue: L(cde, cen) });
/** w Wurzel, s Spross, b Blatt */
export const DISGUISED: readonly SortItem[] = [
  it('karotten', 'w', 'Möhre', 'Carrot', 'Sie wächst im Boden nach unten, trägt feine Seitenwurzeln und keine Blattnarben.', 'It grows downwards in the soil, has fine side roots and no leaf scars.'),
  it('kartoffel', 's', 'Kartoffel', 'Potato', 'Die „Augen“ sind Knospen. Daraus wachsen Triebe mit Blättern.', 'The “eyes” are buds. Shoots with leaves grow from them.'),
  it('kuechenzwiebel', 'b', 'Küchenzwiebel', 'Onion', 'Die dicken Schalen sitzen wie Blätter dicht an einem ganz kurzen Stängel.', 'The thick scales sit like leaves closely around a very short stem.'),
  it('kohlrabi', 's', 'Kohlrabiknolle', 'Kohlrabi bulb', 'Sie wächst über dem Boden. Aus ihr kommen Blattstiele, darunter bleiben Narben.', 'It grows above the ground. Leaf stalks come out of it and leave scars.'),
  it('erbsenranke', 'b', 'Ranke der Erbse', 'Pea tendril', 'Sie sitzt dort, wo sonst die vordersten Teile des Blatts sind.', 'It sits where the foremost parts of the leaf would normally be.'),
  it('kaktus-kugel', 'b', 'Dornen des Kaktus', 'Cactus spines', 'Sie sitzen an Stellen, an denen andere Pflanzen Blätter tragen, und sind nicht grün.', 'They sit where other plants carry leaves, and they are not green.'),
  it('sellerie-gefaerbt', 'b', 'Stange vom Sellerie', 'Celery stick', 'Oben geht sie in die grüne Blattfläche über. Viele Stangen stehen um einen kurzen Stängel.', 'At the top it turns into the green leaf blade. Many sticks stand around a short stem.'),
  it('kaktus-kugel', 's', 'Grüner Körper des Kaktus', 'Green body of the cactus', 'Er trägt die Dornen, speichert Wasser und betreibt Fotosynthese.', 'It carries the spines, stores water and photosynthesises.'),
];
export const GROUPS = [
  { key: 'w', name: L('Wurzel', 'root') },
  { key: 's', name: L('Spross', 'shoot') },
  { key: 'b', name: L('Blatt', 'leaf') },
] as const;
