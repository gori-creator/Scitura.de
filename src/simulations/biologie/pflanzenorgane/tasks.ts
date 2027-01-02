/** Übungsaufgaben „Wurzel, Spross, Blatt“: sechs Arten je Niveau. */
import { L, num, pick, taskMaker, type BiText, type Level } from '../../../sim-core/bio';
import { CUTS, suction } from './model';
import { DISGUISED, GROUPS, PARTS } from './names';
import type { TaskFigure } from './scene';

export type TaskKind = 'organ' | 'versuch' | 'grundorgan' | 'gewebe' | 'ringe' | 'sog' | 'haare' | 'blase' | 'irrtum' | 'bahn' | 'spalt' | 'aufgabe';
export const KINDS: Record<Level, readonly TaskKind[]> = {
  grund: ['organ', 'grundorgan', 'ringe', 'versuch', 'gewebe', 'sog'],
  erhoeht: ['haare', 'irrtum', 'blase', 'bahn', 'spalt', 'aufgabe'],
};
interface Pair {
  q: BiText;
  right: BiText;
  wrong: readonly BiText[];
  why: BiText;
  fig: TaskFigure;
}
const pics = (...p: string[]): TaskFigure => ({ pics: p });
const ORGAN: readonly Pair[] = [
  { fig: pics('raps-ganz'), q: L('Welches Organ nimmt Wasser und Mineralstoffe auf?', 'Which organ takes up water and minerals?'), right: L('die Wurzel', 'the root'), wrong: [L('der Stängel', 'the stem'), L('das Blatt', 'the leaf'), L('die Blüte', 'the flower')], why: L('Die Wurzel steckt im Boden. Ihre feinen Haare liegen zwischen den Erdkrümeln.', 'The root is in the soil. Its fine hairs lie between the crumbs of soil.') },
  { fig: pics('raps-ganz'), q: L('Wo entsteht der meiste Zucker der Pflanze?', 'Where is most of the plant’s sugar made?'), right: L('in den Blättern', 'in the leaves'), wrong: [L('in der Wurzel', 'in the root'), L('im Boden', 'in the soil'), L('in der Blüte', 'in the flower')], why: L('Blätter fangen Licht ein und stellen aus Kohlenstoffdioxid und Wasser Zucker her.', 'Leaves catch light and make sugar from carbon dioxide and water.') },
  { fig: pics('raps-ganz'), q: L('Der Stängel einer Blume wird geknickt. Was geschieht oberhalb der Stelle?', 'The stem of a flower gets bent. What happens above this point?'), right: L('Die Pflanze welkt, weil kaum Wasser ankommt.', 'The plant wilts because hardly any water arrives.'), wrong: [L('Die Blätter wachsen schneller.', 'The leaves grow faster.'), L('Nichts, die Blätter trinken Regen.', 'Nothing, the leaves drink rain.'), L('Die Wurzel wächst oben weiter.', 'The root continues to grow at the top.')], why: L('Im Stängel laufen die Leitungen. Ein Knick unterbricht sie.', 'The pipes run in the stem. A bend interrupts them.') },
];
const TRIAL: readonly Pair[] = [
  { fig: pics('sellerie-querschnitt'), q: L('Eine Selleriestange stand in blauem Wasser. Warum sind im Schnitt nur einzelne Punkte blau?', 'A celery stick stood in blue water. Why are only single dots blue in the cut?'), right: L('Das Wasser steigt nur in den Leitungsbahnen.', 'The water only rises in the vascular bundles.'), wrong: [L('Die Farbe ist ungleich verteilt worden.', 'The dye was spread unevenly.'), L('Die Punkte sind Luftblasen.', 'The dots are air bubbles.'), L('Nur dort ist die Stange lebendig.', 'The stick is only alive there.')], why: L('Die Punkte sind quer durchgeschnittene Leitungen.', 'The dots are pipes cut across.') },
  { fig: pics('sellerie-gefaerbt'), q: L('Eine Stange mit Blättern und eine ohne stehen gleich lang in blauem Wasser. Wo steigt die Farbe höher?', 'One stick with leaves and one without stand in blue water for the same time. Where does the dye rise higher?'), right: L('in der Stange mit Blättern', 'in the stick with leaves'), wrong: [L('in der Stange ohne Blätter', 'in the stick without leaves'), L('in beiden gleich hoch', 'equally high in both'), L('in keiner von beiden', 'in neither')], why: L('An den Blättern verdunstet Wasser. Das zieht neues Wasser nach.', 'Water evaporates from the leaves. This draws up new water.') },
  { fig: pics('sellerie-gefaerbt'), q: L('Du willst zeigen, dass die Blätter den Wasserstrom antreiben. Welcher Vergleich passt?', 'You want to show that the leaves drive the flow of water. Which comparison fits?'), right: L('zwei gleiche Stangen, nur eine hat Blätter', 'two equal sticks, only one has leaves'), wrong: [L('eine Stange im Licht, eine andere ohne Wasser', 'one stick in light, another without water'), L('eine dicke mit Blättern, eine dünne ohne', 'a thick one with leaves, a thin one without'), L('nur eine Stange mit Blättern', 'only one stick with leaves')], why: L('Es darf sich nur eine Sache unterscheiden, sonst weißt du nicht, woran es lag.', 'Only one thing may differ, otherwise you do not know what caused the result.') },
];
const PULL: readonly Pair[] = [
  { fig: pics('blatt'), q: L('An welchem Tag verdunstet eine Birke am meisten Wasser?', 'On which day does a birch evaporate most water?'), right: L('warm, trocken, windig', 'warm, dry, windy'), wrong: [L('kühl und neblig', 'cool and foggy'), L('warm und neblig, kein Wind', 'warm and foggy, no wind'), L('kalt im Winter', 'cold in winter')], why: L('Trockene, bewegte Luft nimmt viel Wasserdampf auf. Im Winter hat die Birke keine Blätter.', 'Dry, moving air takes up much water vapour. In winter the birch has no leaves.') },
  { fig: pics('blatt'), q: L('Der Boden ist ausgetrocknet. Was machen die Spaltöffnungen der meisten Pflanzen?', 'The soil has dried out. What do the stomata of most plants do?'), right: L('Sie schließen sich.', 'They close.'), wrong: [L('Sie öffnen sich weit.', 'They open wide.'), L('Sie bleiben immer gleich weit.', 'They always stay equally wide.'), L('Sie saugen Wasser aus der Luft.', 'They suck water from the air.')], why: L('Die Schließzellen werden schlaff, die Spalte geht zu. So geht weniger Wasser verloren.', 'The guard cells become limp and the pore closes. So less water is lost.') },
  { fig: pics('blatt'), q: L('Du stülpst eine durchsichtige Tüte über einen Zweig mit Blättern. Nach einer Stunde ist sie innen nass. Warum?', 'You put a clear bag over a twig with leaves. After an hour it is wet inside. Why?'), right: L('Aus den Blättern kam Wasserdampf.', 'Water vapour came out of the leaves.'), wrong: [L('Die Tüte war undicht.', 'The bag was leaking.'), L('Die Blätter schwitzen Zucker aus.', 'The leaves sweat out sugar.'), L('Der Zweig trinkt Wasser aus der Luft.', 'The twig drinks water from the air.')], why: L('Der Wasserdampf kann nicht weg und wird an der Tüte wieder flüssig.', 'The water vapour cannot escape and turns liquid again on the bag.') },
];
const MYTHS: readonly Pair[] = [
  { fig: pics('raps-ganz'), q: L('„Die Wurzel pumpt das Wasser bis in die Krone.“ Was stimmt für einen hohen Baum im Sommer?', '“The root pumps the water up into the crown.” What is true for a tall tree in summer?'), right: L('Verdunstung an den Blättern zieht das Wasser nach.', 'Evaporation at the leaves draws the water up.'), wrong: [L('Der Stamm zieht sich wie ein Herz zusammen.', 'The trunk contracts like a heart.'), L('Das Wasser steigt von allein, weil es warm ist.', 'The water rises by itself because it is warm.'), L('Nur der Regen füllt die Krone.', 'Only rain fills the crown.')], why: L('Den Wurzeldruck gibt es auch, er reicht aber nicht bis in hohe Kronen.', 'Root pressure exists too, but it is not enough to reach tall crowns.') },
  { fig: pics('raps-ganz'), q: L('„Pflanzen bekommen ihre Nahrung aus der Erde.“ Was stimmt?', '“Plants get their food from the soil.” What is true?'), right: L('Aus dem Boden kommen Wasser und Mineralstoffe, den Zucker stellen sie selbst her.', 'Water and minerals come from the soil, they make the sugar themselves.'), wrong: [L('Aus dem Boden kommt fertiger Zucker.', 'Ready-made sugar comes from the soil.'), L('Pflanzen fressen Erde.', 'Plants eat soil.'), L('Pflanzen brauchen nur Wasser.', 'Plants only need water.')], why: L('Darum wird die Erde im Topf kaum weniger, obwohl die Pflanze wächst.', 'That is why the soil in the pot hardly gets less although the plant grows.') },
  { fig: pics('kartoffel'), q: L('„Die Kartoffel ist eine Wurzel, sie wächst ja im Boden.“ Was spricht dagegen?', '“The potato is a root, it grows in the soil after all.” What speaks against it?'), right: L('Sie hat Knospen, aus denen Triebe wachsen.', 'It has buds from which shoots grow.'), wrong: [L('Sie enthält Stärke.', 'It contains starch.'), L('Sie ist gelb.', 'It is yellow.'), L('Sie ist essbar.', 'It is edible.')], why: L('Knospen sitzen nur am Spross. Die Kartoffel ist ein verdickter unterirdischer Spross.', 'Buds only sit on shoots. The potato is a thickened underground shoot.') },
];
const LINES: readonly Pair[] = [
  { fig: { cut: 'baum' }, q: L('Ein Tier nagt rund um den Stamm die Rinde mit dem Bast ab. Das Holz bleibt heil. Was geschieht zuerst?', 'An animal gnaws off the bark with the bast all around the trunk. The wood stays intact. What happens first?'), right: L('Die Wurzel bekommt keinen Zucker mehr.', 'The root gets no more sugar.'), wrong: [L('Die Blätter bekommen sofort kein Wasser mehr.', 'The leaves immediately get no more water.'), L('Der Baum wächst schneller.', 'The tree grows faster.'), L('Nichts, Rinde ist tot.', 'Nothing, bark is dead.')], why: L('Der Siebteil liegt außen im Bast, der Holzteil innen. Später stirbt mit der Wurzel der ganze Baum.', 'The phloem is outside in the bast, the xylem inside. Later the whole tree dies with the root.') },
  { fig: { cut: 'spross' }, q: L('Im Frühling treiben Knospen aus, noch ohne grüne Blätter. Woher kommt ihr Zucker?', 'In spring buds sprout, still without green leaves. Where does their sugar come from?'), right: L('aus Speichern in Wurzel und Stamm, auch durch den Siebteil', 'from stores in root and trunk, also through the phloem'), wrong: [L('aus dem Boden durch die Wurzelhaare', 'from the soil through the root hairs'), L('aus der Luft', 'from the air'), L('aus dem Regen', 'from the rain')], why: L('Der Siebteil leitet dorthin, wo Zucker gebraucht wird. Das kann auch nach oben sein.', 'The phloem carries to where sugar is needed. That can also be upwards.') },
  { fig: { cut: 'baum' }, q: L('Ein Nagel steckt in 1 m Höhe im Stamm. Der Baum wächst 10 Jahre und wird 3 m höher. Wo ist der Nagel?', 'A nail is in the trunk at a height of 1 m. The tree grows for 10 years and gets 3 m taller. Where is the nail?'), right: L('immer noch in 1 m Höhe', 'still at a height of 1 m'), wrong: [L('in 4 m Höhe', 'at a height of 4 m'), L('in 2 m Höhe', 'at a height of 2 m'), L('am Boden', 'on the ground')], why: L('In die Höhe wächst der Baum nur an den Spitzen. Der Stamm wird durch das Kambium nur dicker.', 'A tree only grows taller at its tips. The cambium only makes the trunk thicker.') },
];

export const makeTask = taskMaker<TaskKind, TaskFigure>(KINDS, (kind, { r, round, choice, numeric }) => {
  const ask = (list: readonly Pair[]) => {
    const p = list[round % list.length]!;
    return choice(p.q, p.right, p.wrong, p.why, {}, p.fig);
  };
  switch (kind) {
    case 'organ':
      return ask(ORGAN);
    case 'versuch':
      return ask(TRIAL);
    case 'sog':
      return ask(PULL);
    case 'irrtum':
      return ask(MYTHS);
    case 'bahn':
      return ask(LINES);
    case 'grundorgan': {
      const it = DISGUISED[(round * 3 + 1) % DISGUISED.length]!;
      const right = GROUPS.find((x) => x.key === it.group)!;
      const wrong = [...GROUPS.filter((x) => x.key !== it.group).map((x) => x.name), L('Blüte', 'flower')];
      return choice(L(`${it.name.de}: Welches Grundorgan steckt dahinter?`, `${it.name.en}: which basic organ is behind it?`), right.name, wrong, it.clue, { thing: round }, pics(it.pic));
    }
    case 'gewebe':
    case 'aufgabe': {
      const cut = CUTS[(round + (kind === 'gewebe' ? 1 : 2)) % CUTS.length]!;
      const list = PARTS[cut];
      // die Haut des Blatts liegt oben und unten, darum nicht danach fragen
      const i = pick(r, list.map((_, j) => j).filter((j) => cut !== 'blatt' || j > 0));
      const it = list[i]!;
      const others = list.filter((_, j) => j !== i).slice(0, 3);
      if (kind === 'gewebe') return choice(L('Welches Gewebe ist hervorgehoben?', 'Which tissue is highlighted?'), it.name, others.map((x) => x.name), it.job, { cut: CUTS.indexOf(cut), i }, { cut, part: i });
      return choice(L(`Welche Aufgabe hat das hervorgehobene Gewebe?`, `What does the highlighted tissue do?`), it.job, others.map((x) => x.job), L(`Das ist: ${it.name.de}.`, `This is: ${it.name.en}.`), { cut: CUTS.indexOf(cut), i }, { cut, part: i });
    }
    case 'ringe': {
      const years = 5 + Math.floor(r() * 8);
      return numeric(L('Der Streifen zeigt Holz von der Mitte bis zur Rinde. Wie viele Jahre hat der Baum an dieser Stelle gebildet?', 'The strip shows wood from the centre to the bark. How many years did the tree form here?'), years, 0.01, '', L(`Ein heller und ein dunkler Streifen sind zusammen ein Jahr: ${years}`, `One light and one dark stripe together are one year: ${years}`), { years }, { years });
    }
    case 'haare': {
      const n = pick(r, [200, 400, 500, 600, 800]);
      const bare = pick(r, [15, 16, 20]);
      const one = 0.03;
      const x = bare + n * one;
      return numeric(
        L(`Ein Wurzelstück hat ${bare} mm² Oberfläche. Darauf wachsen ${n} Haare mit je ${num(one, 'de', 2)} mm². Wie groß ist die Oberfläche zusammen?`, `A piece of root has a surface of ${bare} mm². ${n} hairs with ${num(one, 'en', 2)} mm² each grow on it. What is the total surface?`),
        x,
        0.01,
        'mm²',
        L(`${bare} + ${n} · ${num(one, 'de', 2)} = ${num(x, 'de', 1)}`, `${bare} + ${n} × ${num(one, 'en', 2)} = ${num(x, 'en', 1)}`),
        { n, bare },
        pics('kressekeimling-wurzelhaare'),
      );
    }
    case 'blase': {
      const leaves = pick(r, [3, 4, 6, 8]);
      const min = pick(r, [2, 3, 5]);
      // verschieden trockene Luft, damit nicht immer dieselbe Zahl herauskommt
      const humidity = pick(r, [25, 50, 75]);
      const way = Math.round(suction(leaves, 1, humidity, 0) * min);
      return numeric(
        L(`An einem Zweig mit ${leaves} Blättern wandert die Luftblase in ${min} Minuten ${way} mm weit. Wie viele mm sind das je Blatt und Minute?`, `On a twig with ${leaves} leaves the air bubble moves ${way} mm in ${min} minutes. How many mm is that per leaf and minute?`),
        way / min / leaves,
        0.01,
        'mm',
        L(`${way} : ${min} : ${leaves} = ${num(way / min / leaves, 'de')}`, `${way} ÷ ${min} ÷ ${leaves} = ${num(way / min / leaves, 'en')}`),
        { leaves, min, humidity },
        pics('blatt'),
      );
    }
    case 'spalt': {
      const area = pick(r, [20, 30, 40, 50, 60]);
      const pct = pick(r, [1, 2]);
      const x = area * pct;
      return numeric(
        L(`Die Unterseite eines Blatts ist ${area} cm² groß. Die Spaltöffnungen nehmen ${pct} % davon ein. Wie viele mm² sind das?`, `The underside of a leaf measures ${area} cm². The stomata take up ${pct}% of it. How many mm² is that?`),
        x,
        0.01,
        'mm²',
        L(`${area} cm² = ${area * 100} mm², davon ${pct} %: ${x} mm². Trotzdem verdunstet hier das meiste Wasser.`, `${area} cm² = ${area * 100} mm², ${pct}% of it: ${x} mm². Even so, most water evaporates here.`),
        { area, pct },
        pics('blatt'),
      );
    }
  }
});
