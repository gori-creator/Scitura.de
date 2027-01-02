/** Übungsaufgaben „Wirbellose Tiere“: sechs Arten je Niveau. */
import { L, mix, num, pick, taskMaker, type BiText, type Level } from '../../../sim-core/bio';
import { ANIMALS, GROUP_OF, GROUPS, legCount, type Animal, type Group, type Legged } from './model';
import { ANIMAL_NAMES, GROUP_MARK, GROUP_NAMES } from './names';

export type TaskKind = 'gruppe' | 'fremder' | 'beine' | 'wurm' | 'bau' | 'aussage' | 'merkmal' | 'vergleich' | 'raetsel' | 'versuch' | 'anteil' | 'begruenden';
export const KINDS: Record<Level, readonly TaskKind[]> = {
  grund: ['gruppe', 'wurm', 'beine', 'fremder', 'bau', 'aussage'],
  erhoeht: ['merkmal', 'versuch', 'raetsel', 'vergleich', 'anteil', 'begruenden'],
};
export type TaskFigure = { pics: readonly (Animal | Legged | 'wurmglas')[] };

interface Pair {
  q: BiText;
  right: BiText;
  wrong: readonly BiText[];
  why: BiText;
  pics?: TaskFigure['pics'];
}
const WORM: readonly Pair[] = [
  { pics: ['regenwurm'], q: L('Womit atmet der Regenwurm?', 'What does the earthworm breathe with?'), right: L('mit der feuchten Haut', 'with its moist skin'), wrong: [L('mit einer Lunge', 'with a lung'), L('mit Kiemen', 'with gills'), L('mit Tracheen', 'with tracheae')], why: L('Sauerstoff löst sich im Schleim auf der Haut und gelangt von dort ins Blut.', 'Oxygen dissolves in the slime on the skin and passes from there into the blood.') },
  { pics: ['regenwurm'], q: L('Wozu braucht der Regenwurm beim Kriechen seine Borsten?', 'What does the earthworm need its bristles for when creeping?'), right: L('Sie halten dicke Ringe am Boden fest.', 'They hold thick rings to the ground.'), wrong: [L('Sie graben wie Schaufeln.', 'They dig like shovels.'), L('Sie schlagen wie Ruder.', 'They beat like oars.'), L('Sie halten ihn warm.', 'They keep it warm.')], why: L('Ohne Halt rutscht der Wurm zurück, zum Beispiel auf Glas.', 'Without a hold the worm slips back, for example on glass.') },
  { pics: ['wurmglas'], q: L('Was geschieht in einem Glas mit Schichten aus Erde und Sand, wenn Regenwürmer darin leben?', 'What happens in a jar with layers of soil and sand when earthworms live in it?'), right: L('Die Schichten vermischen sich.', 'The layers mix.'), wrong: [L('Die Schichten werden dicker.', 'The layers get thicker.'), L('Der Sand sinkt nach unten.', 'The sand sinks to the bottom.'), L('Nichts, Würmer fressen nur Laub.', 'Nothing, worms only eat leaves.')], why: L('Regenwürmer fressen Erde und Laub, graben Gänge und geben oben Kot ab.', 'Earthworms eat soil and leaves, dig burrows and leave casts at the top.') },
  { pics: ['regenwurm'], q: L('Warum sind Regenwürmer für Böden wichtig?', 'Why are earthworms important for soils?'), right: L('Ihre Gänge bringen Luft und Wasser hinein.', 'Their burrows let in air and water.'), wrong: [L('Sie fressen lebende Wurzeln ab.', 'They eat off living roots.'), L('Sie machen den Boden fest und dicht.', 'They make the soil hard and dense.'), L('Sie halten den Boden trocken.', 'They keep the soil dry.')], why: L('Dazu kommt ihr Kot, der reich an Nährstoffen für Pflanzen ist.', 'Their casts are also rich in nutrients for plants.') },
];
const BUILD: readonly Pair[] = [
  { pics: ['weinbergschnecke'], q: L('Woraus besteht das Haus der Weinbergschnecke vor allem?', 'What is the shell of the Roman snail mainly made of?'), right: L('aus Kalk', 'lime'), wrong: [L('aus Knochen', 'bone'), L('aus Holz', 'wood'), L('aus Haaren', 'hair')], why: L('Der Mantel scheidet den Kalk ab. Das Haus wächst mit der Schnecke.', 'The mantle secretes the lime. The shell grows with the snail.') },
  { pics: ['kreuzspinne'], q: L('Warum muss sich eine junge Spinne häuten?', 'Why does a young spider have to moult?'), right: L('Ihr Außenskelett wächst nicht mit.', 'Its outer skeleton does not grow.'), wrong: [L('Sie braucht neue Beine zum Laufen.', 'It needs new legs to walk.'), L('Die alte Haut ist zu warm.', 'The old skin is too warm.'), L('Sie baut daraus ihr Netz.', 'It builds its web from it.')], why: L('Das gilt für alle Gliederfüßer: Insekten, Spinnentiere, Krebstiere und Tausendfüßer.', 'This is true of all arthropods: insects, arachnids, crustaceans and myriapods.') },
  { pics: ['kellerassel'], q: L('Warum leben Kellerasseln unter Steinen und Laub?', 'Why do woodlice live under stones and leaves?'), right: L('Dort bleiben ihre Kiemen feucht.', 'Their gills stay moist there.'), wrong: [L('Dort ist es am hellsten.', 'It is brightest there.'), L('Sie können nur dort schwimmen.', 'They can only swim there.'), L('Dort ist es am trockensten.', 'It is driest there.')], why: L('Asseln sind Krebstiere. Sie atmen an Land mit Kiemen am Hinterleib.', 'Woodlice are crustaceans. On land they breathe with gills on the abdomen.') },
  { pics: ['miesmuschel'], q: L('Was haben Miesmuschel, Schnecke und Kalmar gemeinsam?', 'What do blue mussel, snail and squid have in common?'), right: L('einen weichen Körper mit Mantel', 'a soft body with a mantle'), wrong: [L('ein Haus mit Windungen', 'a coiled shell'), L('acht Beine', 'eight legs'), L('eine Wirbelsäule', 'a backbone')], why: L('Alle drei sind Weichtiere. Beim Kalmar liegt nur noch ein dünner Rest der Schale im Körper.', 'All three are molluscs. In the squid only a thin remainder of the shell lies inside the body.') },
];
const COMPARE: readonly Pair[] = [
  { pics: ['regenwurm', 'weinbergschnecke'], q: L('Worin unterscheidet sich der Blutkreislauf von Regenwurm und Weinbergschnecke?', 'How do the circulations of earthworm and Roman snail differ?'), right: L('Beim Regenwurm bleibt das Blut in Gefäßen.', 'In the earthworm the blood stays in vessels.'), wrong: [L('Nur die Schnecke hat Blut.', 'Only the snail has blood.'), L('Nur der Regenwurm hat einen offenen Kreislauf.', 'Only the earthworm has an open circulation.'), L('Es gibt keinen Unterschied.', 'There is no difference.')], why: L('Der Regenwurm hat einen geschlossenen, die Schnecke einen offenen Kreislauf.', 'The earthworm has a closed circulation, the snail an open one.') },
  { pics: ['kreuzspinne', 'flusskrebs'], q: L('Worin gleichen sich Kreuzspinne und Flusskrebs?', 'In what way are garden spider and crayfish alike?'), right: L('Außenskelett und gegliederte Beine', 'outer skeleton and jointed legs'), wrong: [L('Kiemen an den Beinen', 'gills at the legs'), L('zwei Paar Fühler', 'two pairs of antennae'), L('gleich viele Beine', 'the same number of legs')], why: L('Beide gehören zu den Gliederfüßern.', 'Both belong to the arthropods.') },
  { pics: ['weinbergschnecke', 'miesmuschel'], q: L('Wie atmen Weinbergschnecke und Miesmuschel?', 'How do Roman snail and blue mussel breathe?'), right: L('Schnecke mit Lunge, Muschel mit Kiemen', 'snail with a lung, mussel with gills'), wrong: [L('beide mit Kiemen', 'both with gills'), L('beide mit einer Lunge', 'both with a lung'), L('Schnecke mit Kiemen, Muschel mit Lunge', 'snail with gills, mussel with a lung')], why: L('Die Muschel lebt im Wasser, die Weinbergschnecke an Land.', 'The mussel lives in water, the Roman snail on land.') },
  { pics: ['regenwurm', 'flusskrebs'], q: L('Wo liegt der Nervenstrang bei Regenwurm und Flusskrebs, wo beim Menschen das Rückenmark?', 'Where is the nerve cord in earthworm and crayfish, and where is the spinal cord in humans?'), right: L('bei ihnen am Bauch, bei uns am Rücken', 'on their belly side, on our back'), wrong: [L('bei ihnen am Rücken, bei uns am Bauch', 'on their back, on our belly side'), L('bei allen am Rücken', 'on the back in all of them'), L('bei allen am Bauch', 'on the belly side in all of them')], why: L('Das Bauchmark mit einem Knoten je Abschnitt ist typisch für Ringelwürmer und Gliederfüßer.', 'The ventral nerve cord with a knot in each section is typical of ringed worms and arthropods.') },
];
const REASON: readonly Pair[] = [
  { pics: ['kellerassel'], q: L('In einem Kontrollversuch sind beide Seiten der Schale gleich. Wozu dient er?', 'In a control experiment both sides of the tray are the same. What is it for?'), right: L('Er zeigt, wie stark der Zufall wirkt.', 'It shows how large the effect of chance is.'), wrong: [L('Er macht die Asseln schneller.', 'It makes the woodlice faster.'), L('Er ersetzt den eigentlichen Versuch.', 'It replaces the actual experiment.'), L('Er hält die Asseln feucht.', 'It keeps the woodlice moist.')], why: L('Nur ein deutlich größerer Unterschied als im Kontrollversuch spricht für eine Vorliebe.', 'Only a difference clearly larger than in the control suggests a preference.') },
  { pics: ['regenwurm'], q: L('Nach starkem Regen sieht man viele Regenwürmer auf dem Weg. Warum ist Sonne dort für sie gefährlich?', 'After heavy rain many earthworms can be seen on the path. Why is sunshine dangerous for them there?'), right: L('Ihre Haut trocknet aus, dann können sie nicht atmen.', 'Their skin dries out, then they cannot breathe.'), wrong: [L('Sie sehen dann nichts mehr.', 'They can no longer see.'), L('Ihre Lunge wird zu warm.', 'Their lungs get too warm.'), L('Ihre Borsten fallen aus.', 'Their bristles fall out.')], why: L('Außerdem schadet ihnen das ultraviolette Licht.', 'Ultraviolet light also harms them.') },
  { pics: ['flusskrebs'], q: L('Warum versteckt sich ein Flusskrebs nach der Häutung?', 'Why does a crayfish hide after moulting?'), right: L('Der neue Panzer ist noch weich.', 'The new shell is still soft.'), wrong: [L('Er hat noch keine Kiemen.', 'It has no gills yet.'), L('Er hat seine Augen verloren.', 'It has lost its eyes.'), L('Er kann nur nachts atmen.', 'It can only breathe at night.')], why: L('Der Panzer härtet erst nach einigen Tagen durch Kalk aus.', 'The shell hardens with lime only after some days.') },
  { pics: ['qualle', 'koralle'], q: L('Warum stehen Qualle und Koralle in derselben Gruppe?', 'Why are jellyfish and coral in the same group?'), right: L('Beide fangen Beute mit Nesselzellen.', 'Both catch prey with stinging cells.'), wrong: [L('Beide haben eine Schale aus Kalk.', 'Both have a shell of lime.'), L('Beide schwimmen frei im Meer.', 'Both swim freely in the sea.'), L('Beide sind Pflanzen.', 'Both are plants.')], why: L('Nesseltiere haben einen Hohlraum mit nur einer Öffnung, umgeben von Fangarmen.', 'Cnidarians have one cavity with a single opening surrounded by tentacles.') },
];
const TRUE = [
  L('Wirbellose Tiere haben keine Wirbelsäule.', 'Invertebrates have no backbone.'),
  L('Asseln sind Krebstiere.', 'Woodlice are crustaceans.'),
  L('Korallen sind Tiere.', 'Corals are animals.'),
  L('Die meisten Tierarten sind wirbellos.', 'Most animal species are invertebrates.'),
] as const;
const FALSE = [
  L('Aus einem zerschnittenen Regenwurm werden zwei.', 'An earthworm cut in half becomes two worms.'),
  L('Spinnen sind Insekten.', 'Spiders are insects.'),
  L('Hundertfüßer haben immer hundert Beine.', 'Centipedes always have one hundred legs.'),
  L('Muscheln sind Steine, keine Tiere.', 'Mussels are stones, not animals.'),
  L('Eine Schnecke kann ihr Haus wechseln.', 'A snail can change its shell.'),
] as const;
/** Legespiel: zwei Tiere mit bekannter Beinzahl */
const DUOS: readonly (readonly [Legged, Legged])[] = [['kreuzspinne', 'honigbiene'], ['kellerassel', 'kreuzspinne'], ['flusskrebs', 'honigbiene'], ['kellerassel', 'honigbiene']];
const MANY: Record<Legged, readonly [string, string]> = {
  honigbiene: ['Bienen', 'bees'],
  kreuzspinne: ['Spinnen', 'spiders'],
  flusskrebs: ['Flusskrebse', 'crayfish'],
  kellerassel: ['Asseln', 'woodlice'],
  hundertfuesser: ['Steinläufer', 'stone centipedes'],
};

export const makeTask = taskMaker<TaskKind, TaskFigure>(KINDS, (kind, { r, round, choice, numeric }) => {
  const ask = (list: readonly Pair[]) => {
    const p = list[round % list.length]!;
    return choice(p.q, p.right, p.wrong, p.why, {}, p.pics ? { pics: p.pics } : undefined);
  };
  const others = (g: Group): Group[] => mix(r, GROUPS.filter((x) => x !== g)).slice(0, 3);
  switch (kind) {
    case 'wurm':
      return ask(WORM);
    case 'bau':
      return ask(BUILD);
    case 'vergleich':
      return ask(COMPARE);
    case 'begruenden':
      return ask(REASON);
    case 'gruppe': {
      const a = ANIMALS[(round * 5) % ANIMALS.length]!;
      const g = GROUP_OF[a];
      return choice(L(`${ANIMAL_NAMES[a].de}: Zu welcher Gruppe gehört dieses Tier?`, `${ANIMAL_NAMES[a].en}: which group does this animal belong to?`), GROUP_NAMES[g], others(g).map((x) => GROUP_NAMES[x]), L(`Merkmal: ${GROUP_MARK[g].de}.`, `Feature: ${GROUP_MARK[g].en}.`), { a }, { pics: [a] });
    }
    case 'merkmal': {
      const g = GROUPS[(round * 3 + 2) % GROUPS.length]!;
      const ex = ANIMALS.filter((a) => GROUP_OF[a] === g);
      return choice(L(`Welches Merkmal ist typisch für ${GROUP_NAMES[g].de}?`, `Which feature is typical of ${GROUP_NAMES[g].en.toLowerCase()}?`), GROUP_MARK[g], others(g).map((x) => GROUP_MARK[x]), L(`Beispiele: ${ex.map((a) => ANIMAL_NAMES[a].de).join(', ')}.`, `Examples: ${ex.map((a) => ANIMAL_NAMES[a].en.toLowerCase()).join(', ')}.`), { g }, { pics: ex });
    }
    case 'fremder': {
      const sets: readonly (readonly [Animal, Animal, Animal, Animal])[] = [
        ['regenwurm', 'kreuzspinne', 'flusskrebs', 'kellerassel'],
        ['seestern', 'weinbergschnecke', 'miesmuschel', 'kalmar'],
        ['miesmuschel', 'hundertfuesser', 'kellerassel', 'kreuzspinne'],
        ['kellerassel', 'kalmar', 'weinbergschnecke', 'miesmuschel'],
      ];
      const i = round % sets.length;
      const s = sets[i]!;
      const legs = i % 2 === 0;
      return choice(
        legs ? L('Welches Tier ist kein Gliederfüßer?', 'Which animal is not an arthropod?') : L('Welches Tier ist kein Weichtier?', 'Which animal is not a mollusc?'),
        ANIMAL_NAMES[s[0]],
        s.slice(1).map((x) => ANIMAL_NAMES[x]),
        legs ? L('Gliederfüßer haben ein Außenskelett und gegliederte Beine.', 'Arthropods have an outer skeleton and jointed legs.') : L('Weichtiere haben einen weichen Körper mit Fuß und Mantel.', 'Molluscs have a soft body with foot and mantle.'),
        { odd: s[0], legs: legs ? 1 : 0 },
        { pics: mix(r, s) },
      );
    }
    case 'beine': {
      const [p, q] = DUOS[round % DUOS.length]!;
      const a = pick(r, [2, 3, 4]);
      const b = pick(r, [2, 3, 4, 5]);
      const [x, y] = [legCount(p), legCount(q)];
      return numeric(L(`In einem Terrarium leben ${a} ${MANY[p][0]} und ${b} ${MANY[q][0]}. Wie viele Beine sind das zusammen?`, `${a} ${MANY[p][1]} and ${b} ${MANY[q][1]} live in a terrarium. How many legs is that in total?`), a * x + b * y, 0.01, '', L(`${a} · ${x} + ${b} · ${y} = ${a * x + b * y}`, `${a} × ${x} + ${b} × ${y} = ${a * x + b * y}`), { a, b, p, q }, { pics: [p, q] });
    }
    case 'raetsel': {
      const [p, q] = DUOS[(round + 1) % DUOS.length]!;
      const a = pick(r, [2, 3, 4, 5]);
      const b = pick(r, [3, 4, 5, 6]);
      const [x, y] = [legCount(p), legCount(q)];
      const [n, k] = [a + b, a * x + b * y];
      return numeric(L(`${n} Tiere, nur ${MANY[p][0]} und ${MANY[q][0]}, haben zusammen ${k} Beine. Wie viele ${MANY[p][0]} sind es?`, `${n} animals, only ${MANY[p][1]} and ${MANY[q][1]}, have ${k} legs in total. How many ${MANY[p][1]} are there?`), a, 0.01, '', L(`Wären alle ${n} ${MANY[q][0]}, gäbe es ${n * y} Beine. Es fehlen ${k - n * y}, je Tier ${x - y} mehr: ${k - n * y} : ${x - y} = ${a}`, `If all ${n} were ${MANY[q][1]}, there would be ${n * y} legs. ${k - n * y} are missing, ${x - y} more per animal: ${k - n * y} ÷ ${x - y} = ${a}`), { n, k, p, q }, { pics: [p, q] });
    }
    case 'versuch': {
      const n = pick(r, [20, 25, 40, 50]);
      const wet = Math.round(n * pick(r, [0.76, 0.8, 0.84, 0.88]));
      const share = (100 * wet) / n;
      return numeric(L(`Von ${n} Asseln sitzen nach zehn Minuten ${wet} auf der feuchten Seite. Wie viel Prozent sind das?`, `After ten minutes ${wet} out of ${n} woodlice are on the damp side. What percentage is that?`), share, 0.06, '%', L(`${wet} : ${n} = ${num(wet / n, 'de', 3)} = ${num(share, 'de')} %`, `${wet} ÷ ${n} = ${num(wet / n, 'en', 3)} = ${num(share, 'en')} %`), { n, wet }, { pics: ['kellerassel'] });
    }
    case 'anteil': {
      // Hochrechnen von Probeflächen
      const q = pick(r, [4, 5, 8]);
      const found = pick(r, [6, 8, 10, 12]) * (q === 5 ? 5 : 4);
      const area = pick(r, [50, 100, 200]);
      const per = (found / q) * 4;
      return numeric(L(`In ${q} Proben von je einem Viertel Quadratmeter Wiese finden sich zusammen ${found} Regenwürmer. Wie viele leben dann ungefähr unter ${area} m²?`, `In ${q} samples of a quarter of a square metre of meadow each, ${found} earthworms are found in total. Roughly how many live under ${area} m²?`), per * area, 0.5, '', L(`Je Probe ${num(found / q, 'de', 2)} Würmer, je Quadratmeter ${num(per, 'de')}, zusammen ${num(per, 'de')} · ${area} = ${num(per * area, 'de')}`, `Per sample ${num(found / q, 'en', 2)} worms, per square metre ${num(per, 'en')}, in total ${num(per, 'en')} × ${area} = ${num(per * area, 'en')}`), { q, found, area }, { pics: ['regenwurm'] });
    }
    case 'aussage':
      return choice(L('Welche Aussage stimmt?', 'Which statement is true?'), TRUE[round % TRUE.length]!, mix(r, FALSE).slice(0, 3), L('Die anderen Aussagen sind verbreitete Irrtümer.', 'The other statements are common mistakes.'));
  }
});
