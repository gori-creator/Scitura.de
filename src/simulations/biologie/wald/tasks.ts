/** Übungsaufgaben „Der Wald im Jahr“: sechs Arten je Niveau. */
import { L, num, pick, taskMaker, type BiText, type Level } from '../../../sim-core/bio';
import { LAYERS, spread } from './model';
import { DWELLERS, LAYER_NAMES } from './names';

export type TaskKind = 'stockwerk' | 'fruehblueher' | 'laubabbau' | 'tausch' | 'forst' | 'laubrechnung' | 'licht' | 'netz' | 'irrtum' | 'trocken' | 'nachbarn' | 'lichtanteil';
export const KINDS: Record<Level, readonly TaskKind[]> = {
  grund: ['stockwerk', 'fruehblueher', 'laubabbau', 'tausch', 'laubrechnung', 'forst'],
  erhoeht: ['licht', 'netz', 'nachbarn', 'irrtum', 'trocken', 'lichtanteil'],
};
export type TaskFigure = { pics: readonly string[] } | { trees: readonly boolean[]; size: number; start: number };
interface Pair {
  q: BiText;
  right: BiText;
  wrong: readonly BiText[];
  why: BiText;
  pics?: readonly string[];
}
const SPRING: readonly Pair[] = [
  { pics: ['buschwindroeschen'], q: L('Warum blüht das Buschwindröschen schon im April?', 'Why does the wood anemone flower as early as April?'), right: L('Dann kommt noch viel Licht zum Boden.', 'Plenty of light still reaches the ground.'), wrong: [L('Dann ist es am wärmsten.', 'It is warmest then.'), L('Dann gibt es keine Insekten.', 'There are no insects then.'), L('Dann ist der Boden trocken.', 'The soil is dry then.')], why: L('Im April haben die Buchen noch kaum Blätter. Später ist es am Boden dunkel.', 'In April the beeches hardly have any leaves. Later it is dark on the ground.') },
  { pics: ['wald-fruehling', 'wald-sommer'], q: L('Zwei Fotos aus dem Buchenwald. Was ist im Sommer anders?', 'Two photos of a beech forest. What is different in summer?'), right: L('Das Laubdach lässt kaum Licht durch.', 'The leaf canopy lets hardly any light through.'), wrong: [L('Die Sonne scheint schwächer.', 'The sun shines more weakly.'), L('Die Bäume stehen enger.', 'The trees stand closer together.'), L('Der Boden ist heller.', 'The ground is brighter.')], why: L('Die Blätter fangen das Licht ab. Am Boden kommen nur wenige Prozent an.', 'The leaves catch the light. Only a few percent reach the ground.') },
  { pics: ['buschwindroeschen'], q: L('Im Juli findest du vom Buschwindröschen oberirdisch fast nichts mehr. Wo ist es?', 'In July you find almost nothing of the wood anemone above ground. Where is it?'), right: L('Es überdauert mit einem Spross im Boden.', 'It survives with a stem in the soil.'), wrong: [L('Es ist für immer abgestorben.', 'It has died for ever.'), L('Es ist auf einen Baum gewandert.', 'It has moved onto a tree.'), L('Es wurde zu Moos.', 'It has turned into moss.')], why: L('Im Erdspross sind Vorräte gespeichert. Damit treibt es im nächsten Frühjahr schnell aus.', 'Reserves are stored in the underground stem. With them it grows quickly next spring.') },
];
const LITTER: readonly Pair[] = [
  { pics: ['regenwurm', 'kellerassel', 'pilze'], q: L('Was tun diese Lebewesen mit altem Laub?', 'What do these living things do with old leaves?'), right: L('Sie zerkleinern und zersetzen es.', 'They break it up and decompose it.'), wrong: [L('Sie machen daraus frische Blätter.', 'They turn it into fresh leaves.'), L('Sie lassen es unverändert.', 'They leave it unchanged.'), L('Sie tragen es in die Kronen.', 'They carry it to the crowns.')], why: L('Tiere zerkleinern das Laub, Pilze und Bakterien bauen es weiter ab. So entsteht Humus.', 'Animals break up the leaves, fungi and bacteria decompose them further. This forms humus.') },
  { pics: ['totholz'], q: L('Ein umgestürzter Baum bleibt im Wald liegen. Was stimmt?', 'A fallen tree is left in the forest. What is true?'), right: L('Er ist Wohnung und Nahrung für viele.', 'It is home and food for many.'), wrong: [L('Er ist nutzloser Abfall.', 'It is useless waste.'), L('Er vergiftet den Boden.', 'It poisons the soil.'), L('Er wächst wieder an.', 'It grows back on.')], why: L('Käfer, Asseln, Moose und Pilze leben im Totholz. Seine Stoffe gelangen wieder in den Boden.', 'Beetles, woodlice, mosses and fungi live in dead wood. Its substances return to the soil.') },
  { pics: ['buchenblaetter'], q: L('Jedes Jahr fällt viel Laub. Warum wird die Schicht nicht immer höher?', 'Many leaves fall each year. Why does the layer not grow higher and higher?'), right: L('Bodenlebewesen bauen es ab.', 'Soil organisms break it down.'), wrong: [L('Der Wind trägt alles fort.', 'The wind carries everything away.'), L('Blätter verdunsten.', 'Leaves evaporate.'), L('Die Bäume saugen es auf.', 'The trees suck it up.')], why: L('Aus dem Laub werden Humus, Mineralstoffe, Wasser und Kohlenstoffdioxid.', 'The leaves turn into humus, minerals, water and carbon dioxide.') },
];
const TRADE: readonly Pair[] = [
  { pics: ['steinpilz'], q: L('Was bekommt der Steinpilz vom Baum?', 'What does the mushroom get from the tree?'), right: L('Zucker', 'sugar'), wrong: [L('Sonnenlicht', 'sunlight'), L('Mineralstoffe', 'minerals'), L('Samen', 'seeds')], why: L('Der Baum bildet Zucker bei der Fotosynthese. Pilze können das nicht.', 'The tree makes sugar by photosynthesis. Fungi cannot do that.') },
  { pics: ['steinpilz'], q: L('Was bekommt der Baum vom Pilz?', 'What does the tree get from the fungus?'), right: L('Wasser und Mineralstoffe', 'water and minerals'), wrong: [L('Zucker und Stärke', 'sugar and starch'), L('Licht und Wärme', 'light and warmth'), L('Blätter', 'leaves')], why: L('Das feine Pilzgeflecht erreicht viel mehr Boden als die Wurzeln allein.', 'The fine fungal threads reach much more soil than the roots alone.') },
  { pics: ['steinpilz', 'buchenblaetter'], q: L('Baum und Pilz sind unter der Erde verbunden. Wem nützt das?', 'Tree and fungus are connected under the ground. Who benefits?'), right: L('beiden', 'both'), wrong: [L('nur dem Pilz', 'only the fungus'), L('nur dem Baum', 'only the tree'), L('keinem', 'neither')], why: L('Beide tauschen Stoffe. So eine Partnerschaft heißt Symbiose.', 'Both exchange substances. Such a partnership is called symbiosis.') },
];
const STAND: readonly Pair[] = [
  { pics: ['fichtenforst'], q: L('In diesem Forst stehen nur Fichten. Was ist die Gefahr?', 'Only spruces grow in this plantation. What is the danger?'), right: L('Ein Schädling kann fast alle Bäume befallen.', 'One pest can attack almost all trees.'), wrong: [L('Die Bäume bekommen zu viele Blüten.', 'The trees get too many flowers.'), L('Es gibt zu viele Kräuter.', 'There are too many herbs.'), L('Der Boden wird zu hell.', 'The ground gets too bright.')], why: L('Jeder Nachbar ist eine passende Nahrung für den Borkenkäfer.', 'Every neighbour is suitable food for the bark beetle.') },
  { pics: ['fichten-tot'], q: L('Diese Fichten sind abgestorben. Was wächst darunter nach?', 'These spruces have died. What grows below them?'), right: L('junge Pflanzen, weil es jetzt hell ist', 'young plants, because it is bright now'), wrong: [L('nichts, der Boden ist tot', 'nothing, the soil is dead'), L('nur Steine', 'only stones'), L('die alten Nadeln', 'the old needles')], why: L('Ohne Kronen kommt viel Licht zum Boden. Ein neuer Wald kann entstehen.', 'Without crowns much light reaches the ground. A new forest can develop.') },
  { pics: ['buchenwald'], q: L('Was ist ein Vorteil von Mischwald gegenüber einem reinen Fichtenforst?', 'What is an advantage of mixed forest compared with a pure spruce plantation?'), right: L('Ein Schädling trifft nicht alle Bäume.', 'One pest does not hit all trees.'), wrong: [L('Es fällt nie ein Baum um.', 'No tree ever falls.'), L('Alle Bäume wachsen gleich schnell.', 'All trees grow equally fast.'), L('Man braucht keinen Regen.', 'No rain is needed.')], why: L('Verschiedene Baumarten haben verschiedene Feinde und wurzeln verschieden tief.', 'Different tree species have different enemies and root at different depths.') },
];
const LIGHT: readonly Pair[] = [
  { pics: ['wald-fruehling'], q: L('Wann ist das Licht für Kräuter im Buchenwald am günstigsten?', 'When is the light best for herbs in a beech forest?'), right: L('kurz vor dem Laubaustrieb', 'shortly before the leaves unfold'), wrong: [L('im Hochsommer', 'in midsummer'), L('im September', 'in September'), L('das ganze Jahr gleich', 'the same all year')], why: L('Die Sonne steht schon höher, es wird wärmer, und das Laubdach fehlt noch.', 'The sun is already higher, it gets warmer, and the leaf canopy is still missing.') },
  { pics: ['fichtenforst'], q: L('Warum fehlen in diesem Fichtenforst die Frühblüher?', 'Why are spring flowers missing in this spruce plantation?'), right: L('Fichten behalten ihre Nadeln, es bleibt dunkel.', 'Spruces keep their needles, it stays dark.'), wrong: [L('Fichten werfen im März ihr Laub ab.', 'Spruces shed their leaves in March.'), L('Im Forst gibt es keinen Boden.', 'There is no soil in the plantation.'), L('Frühblüher brauchen Schatten.', 'Spring flowers need shade.')], why: L('Hier gibt es keine helle Zeit im Frühling.', 'There is no bright period in spring here.') },
  { pics: ['farn'], q: L('Dieser Farn wächst im Sommer im dunklen Wald. Was folgt daraus?', 'This fern grows in a dark forest in summer. What follows from that?'), right: L('Ihm genügt wenig Licht.', 'A little light is enough for it.'), wrong: [L('Er braucht gar kein Licht.', 'It needs no light at all.'), L('Er frisst Insekten.', 'It eats insects.'), L('Er blüht im April.', 'It flowers in April.')], why: L('Auch Farne betreiben Fotosynthese. Sie kommen aber mit wenig Licht aus und blühen nie.', 'Ferns photosynthesise too. But they manage with little light and never flower.') },
];
const NET: readonly Pair[] = [
  { pics: ['regenwurm', 'kellerassel'], q: L('Ein Netz hat so feine Maschen, dass diese Tiere nicht hineinkommen. Was passiert mit dem Laub?', 'A net has such fine mesh that these animals cannot get in. What happens to the leaves?'), right: L('Es wird langsamer abgebaut.', 'They decompose more slowly.'), wrong: [L('Es wird schneller abgebaut.', 'They decompose faster.'), L('Es wird gar nicht abgebaut.', 'They do not decompose at all.'), L('Es wird wieder grün.', 'They turn green again.')], why: L('Pilze und Bakterien kommen noch hinein. Aber niemand zerkleinert das Laub vorher.', 'Fungi and bacteria still get in. But nobody breaks up the leaves first.') },
  { pics: ['pilze'], q: L('Warum hängt man zum Vergleich auch einen keimfreien Beutel auf?', 'Why is a germ-free bag used for comparison as well?'), right: L('Er zeigt, was ohne Lebewesen geschieht.', 'It shows what happens without living things.'), wrong: [L('Er hält die anderen warm.', 'It keeps the others warm.'), L('Er füttert die Regenwürmer.', 'It feeds the earthworms.'), L('Er macht den Versuch schöner.', 'It makes the experiment prettier.')], why: L('Nur mit einem Vergleich erkennst du, welchen Anteil die Lebewesen haben.', 'Only a comparison shows what part the living things play.') },
  { pics: ['buchenblaetter'], q: L('Eschenlaub verschwindet schneller als Buchenlaub. Woran liegt das vor allem?', 'Ash leaves vanish faster than beech leaves. What is the main reason?'), right: L('Das Laub ist verschieden gut abbaubar.', 'The leaves differ in how easily they decompose.'), wrong: [L('Die Esche steht immer wärmer.', 'The ash always stands in a warmer place.'), L('Buchenlaub ist aus Kunststoff.', 'Beech leaves are made of plastic.'), L('Eschenlaub weht weg.', 'Ash leaves blow away.')], why: L('Buchenblätter sind zäh und enthalten viel Lignin. Eschenblätter sind weicher und stickstoffreicher.', 'Beech leaves are tough and contain much lignin. Ash leaves are softer and richer in nitrogen.') },
];
const MYTHS: readonly Pair[] = [
  { pics: ['pilze'], q: L('„Pilze sind Pflanzen.“ Was stimmt?', '“Fungi are plants.” What is true?'), right: L('Pilze bilden eine eigene Gruppe ohne Fotosynthese.', 'Fungi form their own group without photosynthesis.'), wrong: [L('Pilze sind Pflanzen ohne Blätter.', 'Fungi are plants without leaves.'), L('Pilze sind Tiere.', 'Fungi are animals.'), L('Pilze sind abgestorbene Wurzeln.', 'Fungi are dead roots.')], why: L('Pilze haben kein Blattgrün. Sie nehmen fertige Nährstoffe auf.', 'Fungi have no chlorophyll. They take up ready-made nutrients.') },
  { pics: ['eichelhaeher'], q: L('„Der Eichelhäher schadet dem Wald, weil er Eicheln nimmt.“ Was stimmt?', '“The jay harms the forest because it takes acorns.” What is true?'), right: L('Aus vergessenen Eicheln wachsen neue Eichen.', 'New oaks grow from forgotten acorns.'), wrong: [L('Er frisst junge Bäume.', 'It eats young trees.'), L('Er nimmt nur Steine.', 'It only takes stones.'), L('Er lebt gar nicht im Wald.', 'It does not live in forests at all.')], why: L('Er vergräbt viele Eicheln als Vorrat und findet nicht alle wieder. So verbreitet er Eichen.', 'It buries many acorns as a store and does not find all of them again. This spreads oaks.') },
  { pics: ['steinpilz'], q: L('„Ein Pilz an der Wurzel macht den Baum krank.“ Was stimmt?', '“A fungus on the root makes the tree ill.” What is true?'), right: L('Viele Pilze sind Partner, manche schaden.', 'Many fungi are partners, some do harm.'), wrong: [L('Jeder Pilz tötet den Baum.', 'Every fungus kills the tree.'), L('Pilze leben nie an Wurzeln.', 'Fungi never live on roots.'), L('Nur tote Bäume haben Pilze.', 'Only dead trees have fungi.')], why: L('Steinpilze tauschen mit dem Baum Stoffe. Andere Arten greifen lebendes Holz an.', 'Penny buns exchange substances with the tree. Other species attack living wood.') },
];
const DRY: readonly Pair[] = [
  { pics: ['steinpilz'], q: L('Warum hilft der Pilz dem Baum besonders bei Trockenheit?', 'Why does the fungus help the tree especially in dry soil?'), right: L('Seine feinen Fäden erreichen kleinste Hohlräume mit Wasser.', 'Its fine threads reach tiny pores that hold water.'), wrong: [L('Er erzeugt selbst Regen.', 'It makes rain itself.'), L('Er wirft Schatten auf die Krone.', 'It shades the crown.'), L('Er verschließt die Blätter.', 'It closes the leaves.')], why: L('Die Fäden sind viel dünner als Wurzeln und durchziehen mehr Boden.', 'The threads are much thinner than roots and run through more soil.') },
  { pics: ['steinpilz'], q: L('Ein Baum wird gefällt. Was geschieht mit dem Steinpilz, der mit ihm verbunden war?', 'A tree is felled. What happens to the mushroom that was connected to it?'), right: L('Ihm fehlt der Zucker vom Baum.', 'It lacks the sugar from the tree.'), wrong: [L('Er wächst schneller.', 'It grows faster.'), L('Er betreibt nun Fotosynthese.', 'It now photosynthesises.'), L('Er wird zur Wurzel.', 'It turns into a root.')], why: L('Ohne lebenden Partner bekommt er kaum noch Nahrung. Er bildet dort bald keine Hüte mehr.', 'Without a living partner it gets hardly any food. It soon stops forming caps there.') },
  { pics: ['fichten-tot', 'borkenkaefer'], q: L('Warum haben Borkenkäfer nach trockenen Sommern leichtes Spiel?', 'Why do bark beetles have an easy time after dry summers?'), right: L('Trockene Fichten haben weniger Harz zur Abwehr.', 'Dry spruces have less resin for defence.'), wrong: [L('Die Käfer trinken das Harz.', 'The beetles drink the resin.'), L('Die Fichten wachsen dann schneller.', 'The spruces grow faster then.'), L('Die Käfer leben dann im Wasser.', 'The beetles then live in water.')], why: L('Gesunde Fichten verkleben eingedrungene Käfer mit Harz. Dafür brauchen sie Wasser.', 'Healthy spruces stick down intruding beetles with resin. They need water for this.') },
];

export const makeTask = taskMaker<TaskKind, TaskFigure>(KINDS, (kind, { r, round, choice, numeric }) => {
  const ask = (list: readonly Pair[]) => {
    const p = list[round % list.length]!;
    return choice(p.q, p.right, p.wrong, p.why, {}, p.pics ? { pics: p.pics } : undefined);
  };
  const both = (x: number, d = 1) => [num(x, 'de', d), num(x, 'en', d)] as const;
  switch (kind) {
    case 'fruehblueher':
      return ask(SPRING);
    case 'laubabbau':
      return ask(LITTER);
    case 'tausch':
      return ask(TRADE);
    case 'forst':
      return ask(STAND);
    case 'licht':
      return ask(LIGHT);
    case 'netz':
      return ask(NET);
    case 'irrtum':
      return ask(MYTHS);
    case 'trocken':
      return ask(DRY);
    case 'stockwerk': {
      const d = pick(r, DWELLERS);
      const wrong = LAYERS.filter((k) => !d.at.includes(k)).slice(0, 3);
      return choice(L(`${d.clue.de} In welches Stockwerk gehört das Lebewesen auf dem Bild?`, `${d.clue.en} Which layer does the living thing in the picture belong to?`), LAYER_NAMES[d.at[0]!], wrong.map((k) => LAYER_NAMES[k]), d.why, { d: d.pic }, { pics: [d.pic] });
    }
    case 'laubrechnung': {
      const m = pick(r, [20, 40, 60, 80]);
      const p = pick(r, [25, 50, 75]);
      const x = (m * (100 - p)) / 100;
      return numeric(L(`In einem Netz liegen ${m} g Laub. Nach einem Jahr sind ${p} % abgebaut. Wie viel Gramm sind übrig?`, `A net contains ${m} g of leaves. After one year ${p} % have decomposed. How many grams are left?`), x, 0.05, 'g', L(`Übrig sind ${100 - p} % von ${m} g, also ${x} g.`, `${100 - p} % of ${m} g are left, so ${x} g.`), { m, p }, { pics: ['buchenblaetter'] });
    }
    case 'lichtanteil': {
      const top = pick(r, [20000, 40000, 50000, 80000]);
      const p = pick(r, [2, 3, 5]);
      const x = (top * p) / 100;
      const t = [top.toLocaleString('de-DE'), top.toLocaleString('en-GB')];
      const xx = [x.toLocaleString('de-DE'), x.toLocaleString('en-GB')];
      return numeric(L(`Über dem Wald misst du ${t[0]} Lux. Am Boden kommen ${p} % an. Wie viel Lux sind das?`, `Above the forest you measure ${t[1]} lux. ${p} % reach the ground. How many lux is this?`), x, x * 0.005, 'lx', L(`${t[0]} · ${both(p / 100, 2)[0]} = ${xx[0]} Lux`, `${t[1]} × ${both(p / 100, 2)[1]} = ${xx[1]} lux`), { top, p }, { pics: ['wald-sommer'] });
    }
    case 'nachbarn': {
      const size = 5;
      for (;;) {
        const trees = Array.from({ length: size * size }, () => r() < 0.55);
        const start = trees.findIndex((t, i) => t && i >= 6);
        const n = start < 0 ? 0 : spread(trees, start, size).filter((d) => d >= 0).length;
        if (n < 3 || n > 11) continue;
        return numeric(L('Ein Käfer kommt nur zur Fichte direkt daneben, nicht schräg. Er beginnt am markierten Baum. Wie viele Fichten werden insgesamt befallen?', 'A beetle only reaches the spruce right next to it, not diagonally. It starts at the marked tree. How many spruces are infested in total?'), n, 0.1, '', L(`Mit dem ersten Baum sind es ${n} Fichten. Die Laubbäume halten die Käfer auf.`, `Including the first tree it is ${n} spruces. The broad-leaved trees stop the beetles.`), { trees: trees.map((t) => (t ? 1 : 0)).join(''), start }, { trees, size, start });
      }
    }
  }
});
