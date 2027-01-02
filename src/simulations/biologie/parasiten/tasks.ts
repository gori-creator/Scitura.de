/** Übungsaufgaben „Parasiten und ihre Wirte“: sechs Arten je Niveau. */
import { L, num, pick, taskMaker, type BiText, type Level } from '../../../sim-core/bio';
import { EGGS, rejects } from './model';
import type { TaskFigure } from './scene';

export type TaskKind = 'wirt' | 'stufe' | 'beziehung' | 'hygiene' | 'glieder' | 'stimmt' | 'mistel' | 'kuckuck' | 'merkmal' | 'millionen' | 'auslese' | 'erklaere';
export const KINDS: Record<Level, readonly TaskKind[]> = {
  grund: ['wirt', 'stufe', 'beziehung', 'hygiene', 'glieder', 'stimmt'],
  erhoeht: ['mistel', 'kuckuck', 'merkmal', 'millionen', 'auslese', 'erklaere'],
};
interface Item {
  q: BiText;
  right: BiText;
  wrong: readonly BiText[];
  why: BiText;
  fig: TaskFigure;
}
const pics = (...p: string[]): TaskFigure => ({ pics: p });
const HOST: readonly Item[] = [
  { fig: pics('rind'), q: L('Welche Rolle hat das Rind im Kreislauf des Rinderbandwurms?', 'Which role do cattle play in the life cycle of the beef tapeworm?'), right: L('Zwischenwirt', 'intermediate host'), wrong: [L('Endwirt', 'final host'), L('Parasit', 'parasite'), L('Räuber', 'predator')], why: L('Im Rind entstehen nur Finnen. Geschlechtsreif wird der Bandwurm im Menschen.', 'Only bladder worms form in cattle. The tapeworm becomes sexually mature in humans.') },
  { fig: pics('bandwurm'), q: L('Wo lebt der ausgewachsene Rinderbandwurm?', 'Where does the adult beef tapeworm live?'), right: L('im Darm des Menschen', 'in the human gut'), wrong: [L('in den Muskeln des Rinds', 'in the muscles of cattle'), L('im Gras der Weide', 'in the grass of the pasture'), L('im Blut des Menschen', 'in human blood')], why: L('Der Mensch ist der Endwirt. Im Darm gibt es gelöste Nährstoffe.', 'Humans are the final host. The gut contains dissolved nutrients.') },
  { fig: { cyst: true }, q: L('Das Bild zeigt eine Blase im Rindermuskel. Was ist das?', 'The picture shows a bladder in cattle muscle. What is it?'), right: L('eine Finne mit dem Kopf eines neuen Bandwurms', 'a bladder worm with the head of a new tapeworm'), wrong: [L('ein Ei des Bandwurms', 'an egg of the tapeworm'), L('ein Glied des Bandwurms', 'a segment of the tapeworm'), L('eine Fettzelle', 'a fat cell')], why: L('Aus dem Ei wird im Rind eine Larve. Sie wird im Muskel zur Finne.', 'In cattle the egg becomes a larva. In the muscle it becomes a bladder worm.') },
];
const STAGE_Q = L('Zähle die Beine. Welche Stufe der Zecke siehst du?', 'Count the legs. Which stage of the tick do you see?');
const STAGE: readonly Item[] = [
  { fig: { tick: 1 }, q: STAGE_Q, right: L('eine Larve', 'a larva'), wrong: [L('eine Nymphe', 'a nymph'), L('eine erwachsene Zecke', 'an adult tick'), L('ein Ei', 'an egg')], why: L('Larven haben sechs Beine, Nymphen und erwachsene Zecken acht.', 'Larvae have six legs, nymphs and adult ticks have eight.') },
  { fig: pics('zecke'), q: L('In welcher Reihenfolge entwickelt sich eine Zecke?', 'In which order does a tick develop?'), right: L('Ei, Larve, Nymphe, erwachsen', 'egg, larva, nymph, adult'), wrong: [L('Ei, Nymphe, Larve, erwachsen', 'egg, nymph, larva, adult'), L('Larve, Ei, Nymphe, erwachsen', 'larva, egg, nymph, adult'), L('Ei, Larve, Puppe, erwachsen', 'egg, larva, pupa, adult')], why: L('Eine Puppe gibt es nicht. Vor jeder neuen Stufe saugt die Zecke Blut.', 'There is no pupa. Before each new stage the tick sucks blood.') },
  { fig: pics('zecke', 'floh'), q: L('Zecke (links) und Floh: Woran erkennst du, dass die Zecke kein Insekt ist?', 'Tick and flea: how can you tell that the tick is not an insect?'), right: L('Sie hat acht Beine.', 'It has eight legs.'), wrong: [L('Sie saugt Blut.', 'It sucks blood.'), L('Sie ist klein.', 'It is small.'), L('Sie hat keinen Wirt.', 'It has no host.')], why: L('Insekten wie der Floh haben sechs Beine. Zecken gehören zu den Spinnentieren.', 'Insects such as the flea have six legs. Ticks belong to the arachnids.') },
];
const REL: readonly Item[] = [
  { fig: pics('honigbiene'), q: L('Die Biene bekommt Nektar, die Blüte wird bestäubt. Wie heißt diese Beziehung?', 'The bee gets nectar, the flower is pollinated. What is this relationship called?'), right: L('Symbiose', 'symbiosis'), wrong: [L('Parasitismus', 'parasitism'), L('Räuber und Beute', 'predation'), L('Konkurrenz', 'competition')], why: L('Beide haben einen Nutzen.', 'Both benefit.') },
  { fig: pics('floh', 'hund'), q: L('Ein Floh saugt Blut an einem Hund. Wem nützt das?', 'A flea sucks blood on a dog. Who benefits?'), right: L('nur dem Floh, der Hund wird geschädigt', 'only the flea, the dog is harmed'), wrong: [L('beiden', 'both'), L('nur dem Hund', 'only the dog'), L('keinem von beiden', 'neither of them')], why: L('Ein Parasit lebt auf Kosten seines Wirts.', 'A parasite lives at the expense of its host.') },
  { fig: pics('marienkaefer'), q: L('Ein Marienkäfer frisst Blattläuse. Was ist er?', 'A ladybird eats aphids. What is it?'), right: L('ein Räuber', 'a predator'), wrong: [L('ein Parasit', 'a parasite'), L('ein Zwischenwirt', 'an intermediate host'), L('ein Symbiosepartner', 'a symbiotic partner')], why: L('Er tötet viele Beutetiere. Ein Parasit lebt meist lange an einem einzigen Wirt.', 'It kills many prey animals. A parasite usually lives on a single host for a long time.') },
];
const HYGIENE: readonly Item[] = [
  { fig: pics('rind'), q: L('Menschlicher Kot gelangt in die Kläranlage und nicht auf die Weide. Was wird dadurch verhindert?', 'Human stool goes to the sewage plant and not onto the pasture. What does this prevent?'), right: L('Rinder nehmen Bandwurmeier auf.', 'Cattle take up tapeworm eggs.'), wrong: [L('Rinder bekommen Zecken.', 'Cattle get ticks.'), L('Menschen essen Fleisch.', 'People eat meat.'), L('Gras wächst.', 'Grass grows.')], why: L('Ohne Eier auf der Weide gibt es keine Finnen im Rind.', 'Without eggs on the pasture there are no bladder worms in cattle.') },
  { fig: pics('kopflaus'), q: L('In einer Klasse gibt es Kopfläuse. Was stimmt?', 'There are head lice in a class. What is true?'), right: L('Läuse wandern von Haar zu Haar, auch in frisch gewaschenes.', 'Lice walk from hair to hair, even into freshly washed hair.'), wrong: [L('Nur ungewaschenes Haar bekommt Läuse.', 'Only unwashed hair gets lice.'), L('Läuse springen wie Flöhe.', 'Lice jump like fleas.'), L('Läuse kommen von Hunden.', 'Lice come from dogs.')], why: L('Kopfläuse sind kein Zeichen von mangelnder Sauberkeit. Man sagt Bescheid, damit alle nachsehen können.', 'Head lice are not a sign of poor hygiene. People are told so that everyone can check.') },
  { fig: pics('bandwurm'), q: L('Fleisch wird gründlich durchgegart. Wo wird der Kreislauf unterbrochen?', 'Meat is cooked through. Where is the cycle interrupted?'), right: L('auf dem Weg vom Fleisch zum Menschen', 'on the way from meat to humans'), wrong: [L('auf dem Weg vom Menschen zur Weide', 'on the way from humans to the pasture'), L('auf dem Weg von der Weide zum Rind', 'on the way from the pasture to cattle'), L('gar nicht', 'not at all')], why: L('Die Finnen sterben beim Garen. Kein neuer Bandwurm wächst heran.', 'The bladder worms die during cooking. No new tapeworm grows.') },
];
const TRUE: readonly Item[] = [
  { fig: pics('zecke'), q: L('„Zecken fallen von Bäumen.“ Was stimmt?', '“Ticks fall from trees.” What is true?'), right: L('Sie sitzen in Gras und Gebüsch und werden abgestreift.', 'They sit in grass and bushes and are brushed off.'), wrong: [L('Sie springen vom Boden hoch.', 'They jump up from the ground.'), L('Sie fliegen ihre Wirte an.', 'They fly to their hosts.'), L('Sie leben nur im Wasser.', 'They live only in water.')], why: L('Zecken können weder springen noch fliegen.', 'Ticks can neither jump nor fly.') },
  { fig: pics('floh'), q: L('„Parasiten töten immer ihren Wirt.“ Was stimmt?', '“Parasites always kill their host.” What is true?'), right: L('Meist lebt der Wirt weiter, wird aber geschädigt.', 'Usually the host lives on but is harmed.'), wrong: [L('Der Wirt hat immer einen Nutzen.', 'The host always benefits.'), L('Parasiten brauchen keinen Wirt.', 'Parasites need no host.'), L('Der Wirt merkt es immer sofort.', 'The host always notices at once.')], why: L('Stirbt der Wirt früh, verliert meist auch der Parasit seine Nahrung.', 'If the host dies early, the parasite usually loses its food too.') },
  { fig: pics('kuckucksnest'), q: L('Im Nest liegt ein fremdes Ei. Was tut ein Kuckuck nicht?', 'A foreign egg lies in the nest. What does a cuckoo not do?'), right: L('Er brütet seine Eier selbst aus.', 'It incubates its own eggs.'), wrong: [L('Er legt Eier in fremde Nester.', 'It lays eggs in other birds’ nests.'), L('Er legt je Nest meist ein Ei.', 'It usually lays one egg per nest.'), L('Er lässt andere Vögel füttern.', 'It lets other birds do the feeding.')], why: L('Andere Vögel brüten und füttern. Das nennt man Brutparasitismus.', 'Other birds incubate and feed. This is called brood parasitism.') },
];
const PLANT: readonly Item[] = [
  { fig: pics('mistel'), q: L('Warum heißt die Mistel Halbparasit?', 'Why is mistletoe called a hemiparasite?'), right: L('Sie holt Wasser vom Baum, bildet Zucker aber selbst.', 'It takes water from the tree but makes sugar itself.'), wrong: [L('Sie lebt nur ein halbes Jahr.', 'It lives only half a year.'), L('Sie schadet nur dem halben Baum.', 'It harms only half the tree.'), L('Sie gibt dem Baum Zucker zurück.', 'It gives sugar back to the tree.')], why: L('Die grünen Blätter betreiben Fotosynthese.', 'The green leaves carry out photosynthesis.') },
  { fig: pics('mistel'), q: L('Eine parasitische Pflanze hat kein Blattgrün. Was folgt daraus?', 'A parasitic plant has no chlorophyll. What follows from this?'), right: L('Sie braucht auch Zucker von ihrem Wirt.', 'It also needs sugar from its host.'), wrong: [L('Sie braucht keinen Wirt.', 'It needs no host.'), L('Sie bildet nachts Zucker.', 'It makes sugar at night.'), L('Sie braucht kein Wasser.', 'It needs no water.')], why: L('Ohne Blattgrün gibt es keine Fotosynthese, auch nicht bei viel Licht. Das Bild zeigt zum Vergleich die grüne Mistel.', 'Without chlorophyll there is no photosynthesis, not even in strong light. For comparison, the picture shows green mistletoe.') },
  { fig: pics('mistel'), q: L('In welches Gewebe reicht die Saugwurzel der Mistel, um Wasser zu bekommen?', 'Which tissue does the sucker root of mistletoe reach to get water?'), right: L('ins Holz', 'the wood'), wrong: [L('nur in die Borke', 'only the bark'), L('in die Blätter des Baums', 'the leaves of the tree'), L('in den Boden', 'the soil')], why: L('Im Holz des Astes fließt das Wasser nach oben.', 'Water flows upwards in the wood of the branch.') },
];
const TRAIT: readonly Item[] = [
  { fig: pics('bandwurm'), q: L('Der Bandwurm hat keinen Darm. Warum kann er trotzdem leben?', 'The tapeworm has no gut. Why can it still live?'), right: L('Er nimmt verdaute Nährstoffe über die Haut auf.', 'It takes up digested nutrients through its skin.'), wrong: [L('Er frisst Zellen der Darmwand.', 'It eats cells of the gut wall.'), L('Er betreibt Fotosynthese.', 'It carries out photosynthesis.'), L('Er braucht keine Energie.', 'It needs no energy.')], why: L('Die Nahrung ist schon vom Wirt verdaut. Die flache Form gibt viel Oberfläche.', 'The food is already digested by the host. The flat shape gives a large surface.') },
  { fig: pics('kopflaus'), q: L('Die Beine der Kopflaus enden in gebogenen Klammern. Wobei helfen sie?', 'The legs of the head louse end in curved claws. What do they help with?'), right: L('sich an Haaren festzuhalten', 'holding on to hair'), wrong: [L('weit zu springen', 'jumping far'), L('zu schwimmen', 'swimming'), L('Beute zu zerteilen', 'cutting up prey')], why: L('Ohne Wirt überlebt eine Kopflaus nur kurze Zeit.', 'Without a host a head louse survives only for a short time.') },
  { fig: pics('floh'), q: L('Welches Merkmal des Flohs passt zum schnellen Wechsel auf einen Wirt?', 'Which feature of the flea fits a quick move onto a host?'), right: L('lange, kräftige Hinterbeine', 'long, strong hind legs'), wrong: [L('große Flügel', 'large wings'), L('acht Beine', 'eight legs'), L('ein Netz aus Seide', 'a web of silk')], why: L('Flöhe haben keine Flügel. Sie springen.', 'Fleas have no wings. They jump.') },
];
const SELECT: readonly Item[] = [
  { fig: { nest: { host: 0, like: 0.95 } }, q: L('Warum gleichen viele Kuckuckseier den Eiern ihres Wirts?', 'Why do many cuckoo eggs resemble the eggs of their host?'), right: L('Unähnliche Eier wurden öfter entfernt.', 'Unlike eggs were removed more often.'), wrong: [L('Der Kuckuck malt sie passend an.', 'The cuckoo paints them to match.'), L('Der Kuckuck will den Wirt täuschen und ändert sie.', 'The cuckoo wants to deceive and changes them.'), L('Die Eier färben sich im Nest um.', 'The eggs change colour in the nest.')], why: L('Die Eier waren von Anfang an verschieden. Nur aus angenommenen Eiern schlüpfen Kuckucke, die das Merkmal weitergeben.', 'The eggs differed from the start. Only accepted eggs hatch into cuckoos that pass the feature on.') },
  { fig: { nest: { host: 1, like: 0.1 } }, q: L('Im Nest der Heckenbraunelle fällt das Kuckucksei stark auf und bleibt trotzdem liegen. Was ist eine gute Erklärung?', 'In the nest of the dunnock the cuckoo egg stands out clearly and still stays. What is a good explanation?'), right: L('Dieser Wirt entfernt fremde Eier kaum.', 'This host hardly removes foreign eggs.'), wrong: [L('Das Ei ist für den Wirt nützlich.', 'The egg is useful to the host.'), L('Der Kuckuck bewacht das Nest.', 'The cuckoo guards the nest.'), L('Das Ei ist unsichtbar.', 'The egg is invisible.')], why: L('Vermutlich ist die Heckenbraunelle noch nicht lange Wirt. Ohne Ablehnung bringt Ähnlichkeit keinen Vorteil.', 'The dunnock has probably not been a host for long. Without rejection likeness brings no advantage.') },
  { fig: { nest: { host: 0, like: 0.3 } }, q: L('Ein Teil der Teichrohrsänger erkennt fremde Eier besser. Was geschieht vermutlich über viele Generationen?', 'Some reed warblers recognise foreign eggs better. What probably happens over many generations?'), right: L('Diese Fähigkeit wird häufiger.', 'This ability becomes more common.'), wrong: [L('Alle lernen es im selben Jahr.', 'All learn it in the same year.'), L('Die Fähigkeit verschwindet.', 'The ability disappears.'), L('Der Kuckuck legt mehr Eier je Nest.', 'The cuckoo lays more eggs per nest.')], why: L('Wer fremde Eier entfernt, zieht mehr eigene Junge groß.', 'Birds that remove foreign eggs raise more young of their own.') },
];
const WHY: readonly Item[] = [
  { fig: pics('bandwurm', 'rind'), q: L('Warum ist die hohe Eizahl beim Bandwurm so wichtig?', 'Why is the high number of eggs so important for the tapeworm?'), right: L('Nur sehr wenige Eier erreichen einen passenden Wirt.', 'Only very few eggs reach a suitable host.'), wrong: [L('Der Bandwurm ernährt sich von den Eiern.', 'The tapeworm feeds on the eggs.'), L('Jedes Ei wird zu einem Rind.', 'Each egg becomes a cow.'), L('Die Eier halten den Darm warm.', 'The eggs keep the gut warm.')], why: L('Der Weg führt über zwei Wirte und hängt oft vom Zufall ab.', 'The way leads through two hosts and often depends on chance.') },
  { fig: pics('zecke', 'reh'), q: L('In einem Gebiet gibt es kaum noch Mäuse. Welche Zeckenstufe trifft das zuerst?', 'There are hardly any mice left in an area. Which tick stage is affected first?'), right: L('die Larven', 'the larvae'), wrong: [L('die Eier', 'the eggs'), L('nur die erwachsenen Weibchen', 'only the adult females'), L('keine', 'none')], why: L('Larven saugen oft an Mäusen. Später fehlen dann auch Nymphen.', 'Larvae often feed on mice. Later nymphs are missing too.') },
  { fig: pics('mistel', 'floh'), q: L('Mistel und Floh sitzen außen auf dem Wirt, der Bandwurm lebt innen. Wie nennt man Parasiten, die außen leben?', 'Mistletoe and flea live on the outside of the host, the tapeworm inside. What are parasites on the outside called?'), right: L('Außenparasiten', 'ectoparasites'), wrong: [L('Zwischenwirte', 'intermediate hosts'), L('Endwirte', 'final hosts'), L('Räuber', 'predators')], why: L('Innenparasiten leben im Körper, zum Beispiel im Darm.', 'Endoparasites live inside the body, for example in the gut.') },
];

export const makeTask = taskMaker<TaskKind, TaskFigure>(KINDS, (kind, { r, round, choice, numeric }) => {
  const ask = (list: readonly Item[]) => {
    const p = list[round % list.length]!;
    return choice(p.q, p.right, p.wrong, p.why, {}, p.fig);
  };
  switch (kind) {
    case 'wirt':
      return ask(HOST);
    case 'stufe':
      return ask(STAGE);
    case 'beziehung':
      return ask(REL);
    case 'hygiene':
      return ask(HYGIENE);
    case 'stimmt':
      return ask(TRUE);
    case 'mistel':
      return ask(PLANT);
    case 'merkmal':
      return ask(TRAIT);
    case 'auslese':
      return ask(SELECT);
    case 'erklaere':
      return ask(WHY);
    case 'glieder': {
      const n = [6, 5, 8][round % 3]!;
      const d = pick(r, [7, 10, 14]);
      return numeric(
        L(`Ein Bandwurm verliert jeden Tag ${n} reife Glieder. Wie viele sind es in ${d} Tagen?`, `A tapeworm loses ${n} ripe segments every day. How many is that in ${d} days?`),
        n * d,
        0,
        '',
        L(`${n} · ${d} = ${n * d} Glieder. Jedes enthält rund 100 000 Eier.`, `${n} × ${d} = ${n * d} segments. Each contains about 100,000 eggs.`),
        { n, d },
        pics('bandwurm'),
      );
    }
    case 'millionen': {
      const n = [5, 7, 9][round % 3]!;
      const d = pick(r, [10, 20, 30]);
      const x = (n * d * EGGS) / 1e6;
      return numeric(
        L(`Ein Bandwurm gibt täglich ${n} Glieder mit je 100 000 Eiern ab. Wie viele Millionen Eier sind das in ${d} Tagen?`, `A tapeworm releases ${n} segments with 100,000 eggs each per day. How many million eggs is that in ${d} days?`),
        x,
        0.01,
        'Mio.',
        L(`${n} · ${d} · 100 000 = ${num(x, 'de', 1)} Millionen`, `${n} × ${d} × 100,000 = ${num(x, 'en', 1)} million`),
        { n, d },
        { egg: true },
      );
    }
    case 'kuckuck': {
      const a = [0.25, 0.5, 0.75][round % 3]!;
      const nests = pick(r, [40, 60, 80, 100]);
      const p = Math.round(100 * rejects(0, a));
      const x = nests - (nests * p) / 100;
      return numeric(
        L(`In ${nests} Nestern liegt je ein Kuckucksei. Die Wirte entfernen ${p} % davon. Wie viele Kuckuckseier bleiben liegen?`, `There is one cuckoo egg in each of ${nests} nests. The hosts remove ${p}% of them. How many cuckoo eggs stay?`),
        x,
        0.01,
        '',
        L(`${nests} · ${100 - p} % = ${num(x, 'de', 0)} Eier`, `${nests} × ${100 - p}% = ${num(x, 'en', 0)} eggs`),
        { nests, p },
        { nest: { host: 0, like: a } },
      );
    }
  }
});
