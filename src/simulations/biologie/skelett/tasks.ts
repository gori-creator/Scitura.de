/** Übungsaufgaben „Skelett und Haltung“: sechs Arten je Niveau. */
import { L, num, pick, taskMaker, type BiText, type Level } from '../../../sim-core/bio';
import { HAND, pull, shock, VERTEBRAE } from './model';
import type { TaskFigure } from './scene';

export type TaskKind = 'knochen' | 'schutz' | 'tier' | 'versuch' | 'stimmt' | 'zaehlen' | 'heben' | 'stoss' | 'mineral' | 'erklaere' | 'vergleich' | 'hebel';
export const KINDS: Record<Level, readonly TaskKind[]> = {
  grund: ['knochen', 'versuch', 'zaehlen', 'schutz', 'tier', 'stimmt'],
  erhoeht: ['heben', 'erklaere', 'stoss', 'vergleich', 'mineral', 'hebel'],
};
interface Item {
  q: BiText;
  right: BiText;
  wrong: readonly BiText[];
  why: BiText;
  fig: TaskFigure;
}
const pics = (...p: string[]): TaskFigure => ({ pics: p });
const BONE_Q = L('Wie heißt der markierte Knochen?', 'What is the marked bone called?');
const BONE: readonly Item[] = [
  { fig: { bone: 1 }, q: BONE_Q, right: L('Schlüsselbein', 'collarbone'), wrong: [L('Brustbein', 'breastbone'), L('Schulterblatt', 'shoulder blade'), L('Rippe', 'rib')], why: L('Das Schlüsselbein liegt quer zwischen Schulter und Brustbein.', 'The collarbone lies crosswise between shoulder and breastbone.') },
  { fig: { bone: 7 }, q: BONE_Q, right: L('Becken', 'pelvis'), wrong: [L('Wirbelsäule', 'spine'), L('Oberschenkelknochen', 'thigh bone'), L('Brustkorb', 'rib cage')], why: L('Das Becken verbindet die Wirbelsäule mit den Beinen.', 'The pelvis connects the spine with the legs.') },
  { fig: { bone: 4 }, q: BONE_Q, right: L('Oberarmknochen', 'upper arm bone'), wrong: [L('Elle', 'ulna'), L('Schlüsselbein', 'collarbone'), L('Oberschenkelknochen', 'thigh bone')], why: L('Im Oberarm liegt ein einzelner Knochen, im Unterarm sind es zwei.', 'There is a single bone in the upper arm, but two in the forearm.') },
];
const GUARD: readonly Item[] = [
  { fig: { bone: 3 }, q: L('Welche Organe schützt dieser Teil des Skeletts?', 'Which organs does this part of the skeleton protect?'), right: L('Herz und Lunge', 'heart and lungs'), wrong: [L('Gehirn', 'brain'), L('Harnblase', 'bladder'), L('Rückenmark', 'spinal cord')], why: L('Die Rippen bilden mit Brustbein und Brustwirbeln den Brustkorb.', 'Ribs, breastbone and chest vertebrae form the rib cage.') },
  { fig: { bone: 6 }, q: L('Was verläuft geschützt im Kanal der Wirbelsäule?', 'What runs protected inside the canal of the spine?'), right: L('das Rückenmark', 'the spinal cord'), wrong: [L('die Luftröhre', 'the windpipe'), L('das gelbe Knochenmark', 'the yellow bone marrow'), L('die Speiseröhre', 'the gullet')], why: L('Das Rückenmark verbindet Gehirn und Körper. Die Wirbel umgeben es.', 'The spinal cord connects brain and body. The vertebrae surround it.') },
  { fig: pics('skelettmodell'), q: L('Welche Aufgabe hat das Skelett nicht?', 'Which of these is not a job of the skeleton?'), right: L('Nahrung verdauen', 'digesting food'), wrong: [L('den Körper stützen', 'supporting the body'), L('Organe schützen', 'protecting organs'), L('mit Muskeln bewegen', 'moving together with muscles')], why: L('Das Skelett stützt, schützt und bewegt. In manchen Knochen entstehen auch Blutzellen.', 'The skeleton supports, protects and moves. Some bones also make blood cells.') },
];
const BEAST: readonly Item[] = [
  { fig: { animal: [1, 5] }, q: L('Welches Gelenk ist beim Vogel markiert?', 'Which joint is marked in the bird?'), right: L('das Fußgelenk', 'the ankle'), wrong: [L('das Knie', 'the knee'), L('die Hüfte', 'the hip'), L('der Ellenbogen', 'the elbow')], why: L('Das Knie liegt höher am Bauch und zeigt nach vorn.', 'The knee lies higher at the belly and points forwards.') },
  { fig: { animal: [0, 4] }, q: L('Welches Gelenk ist bei der Katze markiert?', 'Which joint is marked in the cat?'), right: L('das Knie', 'the knee'), wrong: [L('die Ferse', 'the heel'), L('die Hüfte', 'the hip'), L('die Schulter', 'the shoulder')], why: L('Das Knie verbindet Oberschenkel und Unterschenkel. Es zeigt nach vorn.', 'The knee connects thigh and lower leg. It points forwards.') },
  { fig: { animal: [0, 2] }, q: L('Welcher Knochen ist bei der Katze markiert?', 'Which bone is marked in the cat?'), right: L('das Becken', 'the pelvis'), wrong: [L('das Schulterblatt', 'the shoulder blade'), L('das Brustbein', 'the breastbone'), L('der Oberschenkel', 'the thigh bone')], why: L('Das Becken verbindet auch bei der Katze Wirbelsäule und Hinterbeine.', 'In the cat too, the pelvis connects spine and hind legs.') },
];
const TEST: readonly Item[] = [
  { fig: { test: [1, 0] }, q: L('Ein Hühnerknochen lag mehrere Tage in Essig. Was geschieht, wenn man ein Gewicht anhängt?', 'A chicken bone lay in vinegar for several days. What happens when you hang a weight on it?'), right: L('Er biegt sich.', 'It bends.'), wrong: [L('Er zerbröselt.', 'It crumbles.'), L('Er wird härter.', 'It gets harder.'), L('Er schmilzt.', 'It melts.')], why: L('Essig löst das Mineral. Die biegsamen Fasern bleiben übrig.', 'Vinegar dissolves the mineral. The flexible fibres remain.') },
  { fig: { test: [2, 0] }, q: L('Ein Knochen wurde ausgeglüht. Was geschieht, wenn man ihn belastet?', 'A bone was burnt in a flame. What happens when it is loaded?'), right: L('Er zerbricht.', 'It breaks.'), wrong: [L('Er biegt sich wie Gummi.', 'It bends like rubber.'), L('Er dehnt sich.', 'It stretches.'), L('Er bleibt so fest wie vorher.', 'It stays as strong as before.')], why: L('Die Fasern sind verbrannt. Das Mineral allein ist spröde.', 'The fibres are burnt. The mineral alone is brittle.') },
  { fig: pics('knochen-laengsschnitt'), q: L('Woraus besteht ein Knochen vor allem?', 'What is bone mainly made of?'), right: L('aus Mineral und Fasern', 'mineral and fibres'), wrong: [L('aus Holz und Kalk', 'wood and lime'), L('nur aus Mineral', 'only mineral'), L('nur aus Fett', 'only fat')], why: L('Mineral macht ihn hart, Fasern machen ihn zäh.', 'Mineral makes it hard, fibres make it tough.') },
];
const TRUE: readonly Item[] = [
  { fig: pics('knochen-laengsschnitt'), q: L('„Knochen sind tot.“ Was stimmt?', '“Bones are dead.” What is true?'), right: L('Sie leben und können heilen.', 'They are alive and can heal.'), wrong: [L('Sie bestehen nur aus Kalk.', 'They consist only of lime.'), L('Sie wachsen ein Leben lang in die Länge.', 'They grow longer all life long.'), L('Sie haben keine Blutgefäße.', 'They have no blood vessels.')], why: L('Blutgefäße versorgen den Knochen. Zellen bauen ihn ständig um.', 'Blood vessels supply the bone. Cells keep rebuilding it.') },
  { fig: pics('wirbelsaeule'), q: L('„Die Wirbelsäule ist ein gerader Stab.“ Was stimmt?', '“The spine is a straight rod.” What is true?'), right: L('Von der Seite ist sie geschwungen.', 'Seen from the side it is curved.'), wrong: [L('Sie ist aus einem Stück.', 'It is one single piece.'), L('Sie ist nur beim Baby vorhanden.', 'Only babies have it.'), L('Sie enthält keine Gelenke.', 'It contains no joints.')], why: L('Die Bögen federn zusammen mit den Bandscheiben Stöße ab.', 'The curves cushion shocks together with the discs.') },
  { fig: pics('katzenskelett'), q: L('„Die Giraffe hat viel mehr Halswirbel als wir.“ Was stimmt?', '“The giraffe has many more neck vertebrae than we do.” What is true?'), right: L('Beide haben sieben.', 'Both have seven.'), wrong: [L('Die Giraffe hat zwanzig.', 'The giraffe has twenty.'), L('Der Mensch hat mehr.', 'Humans have more.'), L('Die Giraffe hat nur einen langen.', 'The giraffe has just one long one.')], why: L('Fast alle Säugetiere haben sieben Halswirbel. Bei der Giraffe sind sie länger.', 'Nearly all mammals have seven neck vertebrae. Those of the giraffe are longer.') },
];
const WHY: readonly Item[] = [
  { fig: { model: [true, true] }, q: L('Was leisten die Bandscheiben zwischen den Wirbeln?', 'What do the discs between the vertebrae do?'), right: L('Sie federn und lassen Bewegung zu.', 'They cushion and allow movement.'), wrong: [L('Sie bilden Blutzellen.', 'They make blood cells.'), L('Sie halten die Wirbel starr fest.', 'They keep the vertebrae rigid.'), L('Sie speichern Kalk.', 'They store lime.')], why: L('Die Scheiben geben nach wie ein Kissen. Dadurch wird ein Stoß kleiner.', 'The discs give way like a cushion. This makes a shock smaller.') },
  { fig: { lift: [55, 10] }, q: L('Eine Person hält einen Rucksack mit ausgestreckten Armen. Wie wird es für den Rücken leichter?', 'A person holds a backpack with outstretched arms. How does it get easier for the back?'), right: L('Rucksack nah an den Körper holen', 'bring the backpack close to the body'), wrong: [L('Arme noch weiter strecken', 'stretch the arms even further'), L('Rucksack höher halten', 'hold the backpack higher'), L('schneller atmen', 'breathe faster')], why: L('Bei halbem Abstand müssen die Rückenmuskeln nur halb so stark ziehen.', 'At half the distance the back muscles only have to pull half as hard.') },
  { fig: pics('knochen-laengsschnitt'), q: L('Welchen Vorteil hat der schwammartige Bau in den Knochenenden?', 'What advantage does the sponge-like structure inside the ends of bones have?'), right: L('Feine Bälkchen sind leicht und stabil.', 'Fine struts are light and strong.'), wrong: [L('Der Schwamm saugt Wasser auf.', 'The sponge soaks up water.'), L('Dort ist der Knochen krank.', 'The bone is ill there.'), L('Dort atmet der Knochen.', 'The bone breathes there.')], why: L('Die Bälkchen verteilen die Last in viele Richtungen und sparen Gewicht.', 'The struts spread the load in many directions and save weight.') },
];
const COMPARE: readonly Item[] = [
  { fig: pics('katzenskelett', 'vogelskelett'), q: L('Mensch, Katze und Vogel haben die gleichen Knochen in anderer Länge. Was folgt daraus?', 'Humans, cats and birds have the same bones in different lengths. What does this suggest?'), right: L('Sie haben gemeinsame Vorfahren.', 'They share common ancestors.'), wrong: [L('Sie fressen das Gleiche.', 'They eat the same food.'), L('Sie sind gleich alt.', 'They are the same age.'), L('Der Vogel stammt von der Katze ab.', 'The bird descends from the cat.')], why: L('Ein gleicher Bauplan spricht für Verwandtschaft.', 'A shared body plan points to kinship.') },
  { fig: pics('vogelskelett'), q: L('Unter den Rippen des Vogels steht ein großer Knochenkamm. Was setzt dort an?', 'A large bony keel stands below the bird’s ribs. What attaches there?'), right: L('die Flugmuskeln', 'the flight muscles'), wrong: [L('die Zehen', 'the toes'), L('der Magen', 'the stomach'), L('die Schwanzfedern', 'the tail feathers')], why: L('Der Kamm gehört zum Brustbein. Er bietet den starken Flugmuskeln Platz.', 'The keel belongs to the breastbone. It gives the strong flight muscles room.') },
  { fig: { animal: [0, 5] }, q: L('Die Ferse der Katze liegt weit über dem Boden. Worauf läuft sie?', 'The heel of the cat is far above the ground. What does it walk on?'), right: L('auf den Zehen', 'on its toes'), wrong: [L('auf der ganzen Sohle', 'on the whole sole'), L('auf den Knien', 'on its knees'), L('auf den Fersen', 'on its heels')], why: L('Der Mittelfuß steht schräg nach oben. Nur die Zehen berühren den Boden.', 'The midfoot points upwards. Only the toes touch the ground.') },
];

export const makeTask = taskMaker<TaskKind, TaskFigure>(KINDS, (kind, { r, round, choice, numeric }) => {
  const ask = (list: readonly Item[]) => {
    const p = list[round % list.length]!;
    return choice(p.q, p.right, p.wrong, p.why, {}, p.fig);
  };
  switch (kind) {
    case 'knochen':
      return ask(BONE);
    case 'schutz':
      return ask(GUARD);
    case 'tier':
      return ask(BEAST);
    case 'versuch':
      return ask(TEST);
    case 'stimmt':
      return ask(TRUE);
    case 'erklaere':
      return ask(WHY);
    case 'vergleich':
      return ask(COMPARE);
    case 'zaehlen': {
      const [w, m, fi] = HAND;
      const { neck, chest, loin } = VERTEBRAE;
      const which = round % 3;
      if (which === 0) return numeric(L(`Eine Hand hat ${w} Handwurzelknochen, ${m} Mittelhandknochen und ${fi} Fingerknochen. Wie viele Knochen sind es zusammen?`, `A hand has ${w} wrist bones, ${m} palm bones and ${fi} finger bones. How many bones are there altogether?`), w + m + fi, 0, '', L(`${w} + ${m} + ${fi} = ${w + m + fi}`, `${w} + ${m} + ${fi} = ${w + m + fi}`), { w, m, fi }, pics('roentgenbild-hand'));
      if (which === 1) return numeric(L(`Die Wirbelsäule hat ${neck} Halswirbel, ${chest} Brustwirbel und ${loin} Lendenwirbel. Wie viele sind es zusammen?`, `The spine has ${neck} neck vertebrae, ${chest} chest vertebrae and ${loin} loin vertebrae. How many are there altogether?`), neck + chest + loin, 0, '', L(`${neck} + ${chest} + ${loin} = ${neck + chest + loin}`, `${neck} + ${chest} + ${loin} = ${neck + chest + loin}`), { neck, chest, loin }, pics('wirbelsaeule'));
      const hand = w + m + fi;
      return numeric(L(`Eine Hand hat ${hand} Knochen. Wie viele Knochen haben beide Hände zusammen?`, `One hand has ${hand} bones. How many bones do both hands have together?`), 2 * hand, 0, '', L(`2 · ${hand} = ${2 * hand}. Das ist mehr als ein Viertel aller 206 Knochen.`, `2 × ${hand} = ${2 * hand}. That is more than a quarter of all 206 bones.`), { hand }, pics('roentgenbild-hand'));
    }
    case 'heben': {
      const kg = pick(r, [8, 10, 12]);
      const d = [30, 50, 40][round % 3]!;
      const x = pull(kg, d);
      return numeric(
        L(`Ein Rucksack von ${kg} kg wird ${d} cm vor der Wirbelsäule gehalten. Die Rückenmuskeln greifen 5 cm dahinter an. So stark wie das Gewicht von wie viel Kilogramm ziehen sie?`, `A ${kg} kg backpack is held ${d} cm in front of the spine. The back muscles act 5 cm behind it. They pull as hard as the weight of how many kilograms?`),
        x,
        0.5,
        'kg',
        L(`${d} : 5 = ${d / 5}, also ${d / 5} · ${kg} kg = ${x} kg`, `${d} ÷ 5 = ${d / 5}, so ${d / 5} × ${kg} kg = ${x} kg`),
        { kg, d },
        { lift: [d, kg] },
      );
    }
    case 'hebel': {
      const [d1, d2] = pick(r, [
        [30, 60],
        [20, 60],
        [20, 50],
      ] as const);
      const kg = [5, 10, 15][round % 3]!;
      const x = d2 / d1;
      return numeric(
        L(`Jemand hält ${kg} kg erst ${d1} cm, dann ${d2} cm vor der Wirbelsäule. Wievielmal so stark ziehen die Rückenmuskeln danach?`, `Someone holds ${kg} kg first ${d1} cm, then ${d2} cm in front of the spine. How many times as hard do the back muscles pull afterwards?`),
        x,
        0.05,
        '',
        L(`${d2} : ${d1} = ${num(x, 'de', 1)}. Der Zug wächst wie der Abstand.`, `${d2} ÷ ${d1} = ${num(x, 'en', 1)}. The pull grows with the distance.`),
        { d1, d2, kg },
        pics('rucksack'),
      );
    }
    case 'stoss': {
      const way = [2, 2.5, 4][round % 3]!;
      const drop = pick(r, [5, 10]);
      const x = shock(way, drop);
      return numeric(
        L(`Im Modell gilt: Stoß = 1 + Fallhöhe : Federweg. Das Modell fällt ${drop} cm und gibt ${num(way, 'de')} cm nach. Wievielmal so groß wie das Gewicht ist der Stoß?`, `In the model: shock = 1 + drop height ÷ spring travel. The model drops ${drop} cm and gives way by ${num(way, 'en')} cm. How many times the weight is the shock?`),
        x,
        0.06,
        '',
        L(`1 + ${drop} : ${num(way, 'de')} = ${num(x, 'de', 2)}`, `1 + ${drop} ÷ ${num(way, 'en')} = ${num(x, 'en', 2)}`),
        { way, drop },
        { model: [way > 2, way > 3] },
      );
    }
    case 'mineral': {
      const m = [200, 300, 400][round % 3]!;
      const p = pick(r, [65, 25]);
      const x = (m * p) / 100;
      return numeric(
        L(`Ein Knochen wiegt ${m} g. ${p} % davon sind ${p === 65 ? 'Mineral' : 'Fasern'}. Wie viel Gramm sind das?`, `A bone weighs ${m} g. ${p}% of it is ${p === 65 ? 'mineral' : 'fibre'}. How many grams is that?`),
        x,
        0.5,
        'g',
        L(`${m} g · ${num(p / 100, 'de', 2)} = ${x} g`, `${m} g × ${num(p / 100, 'en', 2)} = ${x} g`),
        { m, p },
        pics('knochen-laengsschnitt'),
      );
    }
  }
});
