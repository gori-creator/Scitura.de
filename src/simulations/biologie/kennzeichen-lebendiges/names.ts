/** Namen, Kennzeichen und Begründungen. */
import { L, type BiText } from '../../../sim-core/bio';
import type { Jar, Mark, Probe, Sign, Thing, Verdict } from './model';

export const THING: Record<Thing, BiText> = {
  hund: L('Hund', 'Dog'),
  eiche: L('Eiche', 'Oak'),
  pilze: L('Pilze', 'Fungi'),
  samen: L('Leinsamen', 'Linseed'),
  schneckenhaus: L('Schneckenhaus', 'Snail shell'),
  kerze: L('Kerze', 'Candle'),
  roboter: L('Roboter', 'Robot'),
  auto: L('Auto', 'Car'),
  kristall: L('Kristall', 'Crystal'),
  virus: L('Virus', 'Virus'),
};
export const SIGN: Record<Sign, BiText> = {
  stoff: L('Stoffwechsel', 'Metabolism'),
  bewegung: L('Bewegung', 'Movement'),
  wachstum: L('Wachstum', 'Growth'),
  fort: L('Fortpflanzung', 'Reproduction'),
  reiz: L('Reizbarkeit', 'Sensitivity'),
  zellen: L('Aus Zellen gebaut', 'Made of cells'),
};
export const MARK: Record<Mark, BiText> = {
  ja: L('ja', 'yes'),
  ruht: L('ja, ruht', 'yes, resting'),
  aehnlich: L('nur ähnlich', 'only similar'),
  nein: L('nein', 'no'),
};
export const VERDICT_TEXT: Record<Verdict, BiText> = {
  lebt: L('Lebt: alle sechs Kennzeichen', 'Alive: all six signs'),
  ruht: L('Lebt, aber ruht', 'Alive, but resting'),
  tot: L('Lebt nicht: Rest eines Tiers', 'Not alive: remains of an animal'),
  nie: L('Lebt nicht', 'Not alive'),
  grenzfall: L('Grenzfall: kein Lebewesen', 'Borderline: not a living thing'),
};
/** Begründungen in der Reihenfolge der Kennzeichen */
export const WHY: Record<Thing, readonly BiText[]> = {
  hund: [
    L('Er frisst, atmet und scheidet Stoffe aus.', 'It eats, breathes and gets rid of waste.'),
    L('Er bewegt sich aus eigener Kraft.', 'It moves by its own power.'),
    L('Aus dem Welpen wird ein großer Hund.', 'The puppy becomes a large dog.'),
    L('Hunde bekommen Welpen.', 'Dogs have puppies.'),
    L('Er hört, riecht, sieht und reagiert.', 'It hears, smells, sees and reacts.'),
    L('Haut, Muskeln, Blut: alles aus Zellen.', 'Skin, muscles, blood: all made of cells.'),
  ],
  eiche: [
    L('Die Blätter betreiben Fotosynthese, alle Zellen atmen.', 'The leaves photosynthesise, all cells respire.'),
    L('Langsam: Zweige wachsen zum Licht, Blätter drehen sich.', 'Slowly: twigs grow towards the light, leaves turn.'),
    L('Aus der Eichel wird ein hoher Baum.', 'The acorn becomes a tall tree.'),
    L('Aus Blüten entstehen Eicheln.', 'Acorns develop from flowers.'),
    L('Sie reagiert auf Licht, Schwerkraft und Jahreszeiten.', 'It reacts to light, gravity and the seasons.'),
    L('Blatt, Holz und Wurzel bestehen aus Zellen.', 'Leaf, wood and root consist of cells.'),
  ],
  pilze: [
    L('Sie bauen Holz ab und nehmen die Stoffe auf.', 'They break down wood and take up the substances.'),
    L('Langsam: Der Stiel krümmt sich, bis der Hut waagerecht steht.', 'Slowly: the stalk bends until the cap is level.'),
    L('Das Pilzgeflecht breitet sich im Holz aus.', 'The fungal network spreads through the wood.'),
    L('Unter dem Hut entstehen Sporen.', 'Spores form under the cap.'),
    L('Sie reagieren auf Feuchtigkeit, Licht und Schwerkraft.', 'They react to moisture, light and gravity.'),
    L('Sie bestehen aus langen Zellfäden.', 'They consist of long threads of cells.'),
  ],
  samen: [
    L('Im trockenen Samen läuft er nur äußerst langsam.', 'In a dry seed it runs only extremely slowly.'),
    L('Erst der Keimling bewegt sich: Die Wurzel wächst nach unten.', 'Only the seedling moves: the root grows downwards.'),
    L('Es beginnt, wenn Wasser und Wärme da sind.', 'It starts when water and warmth are there.'),
    L('Erst die Pflanze blüht und bildet neue Samen.', 'Only the plant flowers and forms new seeds.'),
    L('Der Samen reagiert auf Wasser und Wärme: Er keimt.', 'The seed reacts to water and warmth: it germinates.'),
    L('Im Samen liegt ein Embryo aus lebenden Zellen.', 'Inside the seed is an embryo of living cells.'),
  ],
  schneckenhaus: [
    L('Die leere Schale nimmt nichts auf und gibt nichts ab.', 'The empty shell takes in nothing and releases nothing.'),
    L('Nur die Schnecke kroch. Die Schale wurde getragen.', 'Only the snail crawled. The shell was carried.'),
    L('Die Schnecke baute an. Ohne sie wächst nichts mehr.', 'The snail added to it. Without the snail nothing grows.'),
    L('Schnecken legen Eier, Schalen nicht.', 'Snails lay eggs, shells do not.'),
    L('Die leere Schale reagiert nicht.', 'The empty shell does not react.'),
    L('Sie besteht vor allem aus Kalk, nicht aus Zellen.', 'It consists mainly of lime, not of cells.'),
  ],
  kerze: [
    L('Wachs verbrennt mit Sauerstoff. Die Kerze baut daraus nichts auf.', 'Wax burns with oxygen. The candle builds nothing from it.'),
    L('Die Flamme flackert, weil heiße Luft aufsteigt.', 'The flame flickers because hot air rises.'),
    L('Sie wird beim Brennen kleiner.', 'It gets smaller while burning.'),
    L('Eine Flamme kann andere Dochte anzünden. Neue Kerzen entstehen nicht.', 'A flame can light other wicks. No new candles are made.'),
    L('Luftzug drückt die Flamme weg. Sie nimmt ihn nicht wahr.', 'A draught pushes the flame away. It does not sense it.'),
    L('Wachs und Docht: keine lebenden Zellen.', 'Wax and wick: no living cells.'),
  ],
  roboter: [
    L('Er braucht Strom, baut aber keine eigenen Stoffe auf.', 'It needs electricity but builds no substances of its own.'),
    L('Ein Motor treibt ihn an, ein Mensch hat ihn gebaut.', 'A motor drives it, a person built it.'),
    L('Er bleibt so groß, wie er gebaut wurde.', 'It stays the size it was built.'),
    L('Aus ihm entsteht kein kleiner Roboter.', 'No little robot comes from it.'),
    L('Sensoren messen, ein Programm entscheidet.', 'Sensors measure, a program decides.'),
    L('Kunststoff und Metall. Auch Akkuzellen leben nicht.', 'Plastic and metal. Battery cells are not alive either.'),
  ],
  auto: [
    L('Es braucht Kraftstoff oder Strom, baut aber nichts daraus auf.', 'It needs fuel or electricity but builds nothing from it.'),
    L('Ein Motor bewegt es, ein Mensch lenkt.', 'A motor moves it, a person steers.'),
    L('Es wird in der Fabrik fertig gebaut.', 'It is completely built in the factory.'),
    L('Aus Autos entstehen keine kleinen Autos.', 'Cars do not produce little cars.'),
    L('Sensoren lösen Technik aus, zum Beispiel die Wischer.', 'Sensors trigger technology, for example the wipers.'),
    L('Blech, Glas und Gummi: keine Zellen.', 'Metal, glass and rubber: no cells.'),
  ],
  kristall: [
    L('Er nimmt keine Nahrung auf und wandelt nichts um.', 'It takes in no food and converts nothing.'),
    L('Er bewegt sich nicht von selbst.', 'It does not move by itself.'),
    L('Er wird größer, weil sich außen Teilchen anlagern.', 'It gets larger because particles attach to the outside.'),
    L('Bruchstücke können weiterwachsen. Nachkommen sind das nicht.', 'Fragments can go on growing. They are not offspring.'),
    L('Er nimmt keine Reize wahr.', 'It senses no stimuli.'),
    L('Er besteht aus geordneten Teilchen, nicht aus Zellen.', 'It consists of ordered particles, not of cells.'),
  ],
  virus: [
    L('Außerhalb einer Zelle läuft kein Stoffwechsel ab.', 'Outside a cell there is no metabolism.'),
    L('Es wird von Luft oder Wasser getragen.', 'It is carried by air or water.'),
    L('Viren werden fertig zusammengesetzt und wachsen nicht.', 'Viruses are assembled complete and do not grow.'),
    L('Nur in fremden Zellen werden neue Viren gebaut.', 'New viruses are built only inside other cells.'),
    L('Es nimmt keine Reize wahr.', 'It senses no stimuli.'),
    L('Hülle und Erbgut, aber keine Zelle.', 'Coat and genetic material, but no cell.'),
  ],
};
export const JAR: Record<Jar, BiText> = {
  feucht: L('feucht, 20 °C', 'moist, 20 °C'),
  trocken: L('trocken, 20 °C', 'dry, 20 °C'),
  kalt: L('feucht, 4 °C', 'moist, 4 °C'),
  gekocht: L('gekocht, feucht', 'boiled, moist'),
};
export const JAR_END: Record<Jar, BiText> = {
  feucht: L('Wasser und Wärme: Der Samen keimt. Erst kommt die Wurzel, dann der Spross.', 'Water and warmth: the seed germinates. First the root appears, then the shoot.'),
  trocken: L('Ohne Wasser ruht der Samen. Er lebt und kann später noch keimen.', 'Without water the seed rests. It is alive and can still germinate later.'),
  kalt: L('Der Samen quillt, aber für die Bohne ist es zu kalt. In der Wärme kann er noch keimen.', 'The seed swells, but it is too cold for the bean. In the warmth it can still germinate.'),
  gekocht: L('Kochen hat den Embryo getötet. Der Samen quillt, keimt aber nie.', 'Boiling has killed the embryo. The seed swells but never germinates.'),
};
export const PROBE: Record<Probe, BiText> = {
  kerze: L('Kerze', 'Candle'),
  keimend: L('Keimende Bohnen', 'Germinating beans'),
  trocken: L('Trockene Bohnen', 'Dry beans'),
  kiesel: L('Kieselsteine', 'Pebbles'),
};
export const PROBE_SHORT: Record<Probe, BiText> = { kerze: L('Kerze', 'Candle'), keimend: L('keimend', 'sprouting'), trocken: L('trocken', 'dry'), kiesel: L('Kiesel', 'pebbles') };
export const PROBE_WHY: Record<Probe, BiText> = {
  kerze: L('Auch die Kerze verbraucht Sauerstoff. Ein einziges Kennzeichen reicht also nicht als Beweis.', 'The candle uses oxygen too. So one single sign is not enough as proof.'),
  keimend: L('Die Keimlinge atmen: Sauerstoff wird weniger, Kohlenstoffdioxid mehr.', 'The seedlings respire: there is less oxygen and more carbon dioxide.'),
  trocken: L('Keine messbare Änderung. Die Samen leben trotzdem, sie ruhen.', 'No measurable change. The seeds are alive all the same, they are resting.'),
  kiesel: L('Keine Änderung: Steine atmen nicht.', 'No change: stones do not respire.'),
};
