/** Übungsaufgaben „Bau der Biomembran“: sechs Arten je Niveau. */
import { L, mix, pick, taskMaker, type BiText, type Level } from '../../../sim-core/bio';
import { FITS, PUMP, vesicle, way, type Year } from './model';
import { FINDING_TEXT, MODEL_NAME, PART, PART_TEXT, PARTS, VERDICT } from './names';

export type TaskKind = 'teil' | 'lipid' | 'struktur' | 'weg' | 'gefaelle' | 'pumpe' | 'modell' | 'mobil' | 'bete' | 'lipidweg' | 'blaeschen' | 'aktiv';
export const KINDS: Record<Level, readonly TaskKind[]> = {
  grund: ['teil', 'lipid', 'struktur', 'weg', 'gefaelle', 'pumpe'],
  erhoeht: ['modell', 'mobil', 'bete', 'lipidweg', 'blaeschen', 'aktiv'],
};
export type TaskFigure = { pic: 'lipid' | 'mosaik' | 'versuch' | 'bete' | 'pumpe' | Year };

interface Pair {
  q: BiText;
  right: BiText;
  wrong: readonly BiText[];
  why: BiText;
}

const LIPID: readonly Pair[] = [
  { q: L('Wie liegt ein Phospholipid in der Doppelschicht?', 'How does a phospholipid lie in the bilayer?'), right: L('Der Kopf zeigt zum Wasser, die Schwänze zeigen zueinander ins Innere.', 'The head faces the water, the tails face each other inside.'), wrong: [L('Die Schwänze zeigen zum Wasser, die Köpfe nach innen.', 'The tails face the water, the heads face inwards.'), L('Alle Moleküle liegen quer in der Mitte.', 'All molecules lie crosswise in the middle.'), L('Kopf und Schwänze zeigen beide zum Wasser.', 'Head and tails both face the water.')], why: L('Der Kopf ist wasserliebend, die Schwänze sind wassermeidend.', 'The head is water-loving, the tails avoid water.') },
  { q: L('Warum bildet sich eine Doppelschicht ohne Bauplan?', 'Why does a bilayer form without a building plan?'), right: L('So liegen die Schwänze nicht im Wasser und die Köpfe im Wasser. Das ist die bevorzugte Anordnung.', 'This keeps the tails out of the water and the heads in it. It is the favoured arrangement.'), wrong: [L('Der Zellkern setzt jedes Lipid einzeln an seinen Platz.', 'The nucleus puts each lipid in its place.'), L('Die Lipide haben sich verabredet.', 'The lipids have agreed on it.'), L('Die Proteine kleben die Lipide fest.', 'The proteins glue the lipids down.')], why: L('Die Ordnung entsteht durch die Wechselwirkung mit dem Wasser (hydrophober Effekt).', 'Order arises from the interaction with water (hydrophobic effect).') },
];

const STRUCT: readonly Pair[] = [
  { q: L('Lipide mit nur einem Schwanz werden in Wasser verteilt. Was entsteht bevorzugt?', 'Lipids with a single tail are spread in water. What forms preferably?'), right: L('kleine Kugeln (Mizellen) mit den Schwänzen innen', 'small balls (micelles) with the tails inside'), wrong: [L('eine Zellwand', 'a cell wall'), L('Kugeln mit den Köpfen innen', 'balls with the heads inside'), L('ein fester Kristall in der Mitte', 'a solid crystal in the middle')], why: L('Ein Schwanz passt wie ein Kegel in eine Kugel.', 'One tail fits like a cone into a ball.') },
  { q: L('Viele Phospholipide sind in Wasser. Warum schließt sich eine große Doppelschicht zum Bläschen?', 'Many phospholipids are in water. Why does a large bilayer close into a bubble?'), right: L('Am Rand lägen sonst Schwänze am Wasser. Ein Bläschen hat keinen Rand.', 'Otherwise tails would touch water at the edge. A bubble has no edge.'), wrong: [L('Weil innen Luft sein muss.', 'Because there must be air inside.'), L('Weil die Lipide zu schwer sind.', 'Because the lipids are too heavy.'), L('Weil das Wasser die Lipide nach außen saugt.', 'Because water sucks the lipids outwards.')], why: L('Im Bläschen ist innen und außen Wasser, die Schwänze liegen geschützt.', 'A vesicle has water inside and out, the tails are protected.') },
];

const WAY: readonly Pair[] = [
  { q: L('Wie gelangt Sauerstoff durch die Membran?', 'How does oxygen cross the membrane?'), right: L('durch einfache Diffusion durch die Lipidschicht', 'by simple diffusion through the lipid layer'), wrong: [L('nur mit ATP über eine Pumpe', 'only with ATP through a pump'), L('gar nicht', 'not at all'), L('nur durch einen Kanal für Ionen', 'only through an ion channel')], why: L('O₂ ist klein und unpolar.', 'O₂ is small and non-polar.') },
  { q: L('Wie gelangt ein Natrium-Ion entlang seines Gefälles durch die Membran?', 'How does a sodium ion cross the membrane down its gradient?'), right: L('durch einen Ionenkanal', 'through an ion channel'), wrong: [L('durch einfache Diffusion durch die Lipidschicht', 'by simple diffusion through the lipid layer'), L('durch einen Carrier für Glucose', 'through a glucose carrier'), L('gar nicht', 'not at all')], why: L('Ionen meiden die wassermeidende Mitte; Kanäle bieten einen Weg. ATP wird nicht gebraucht.', 'Ions avoid the water-avoiding middle; channels offer a route. No ATP is needed.') },
  { q: L('Wie gelangt Glucose entlang ihres Gefälles in viele Zellen?', 'How does glucose enter many cells down its gradient?'), right: L('mit einem Carrier, ohne ATP', 'with a carrier, without ATP'), wrong: [L('durch einfache Diffusion in großer Menge', 'by simple diffusion in large amounts'), L('nur mit der Natrium-Kalium-Pumpe', 'only with the sodium-potassium pump'), L('durch einen Wasserkanal', 'through a water channel')], why: L('Das heißt erleichterte Diffusion. Manche Zellen nehmen Glucose zusätzlich anders auf.', 'This is facilitated diffusion. Some cells also take up glucose in other ways.') },
];

const MOBIL: readonly Pair[] = [
  { q: L('Bakterien wachsen bei Kälte. Welche Veränderung der Membranlipide hält die Membran beweglich?', 'Bacteria grow in the cold. Which change of the membrane lipids keeps the membrane mobile?'), right: L('mehr ungesättigte Fettsäuren', 'more unsaturated fatty acids'), wrong: [L('mehr gesättigte Fettsäuren', 'more saturated fatty acids'), L('längere gerade Schwänze', 'longer straight tails'), L('keine Lipide mehr', 'no lipids any more')], why: L('Knicke stören das dichte Packen.', 'Kinks disturb close packing.') },
  { q: L('Wie wirkt Cholesterin in tierischen Membranen auf die Beweglichkeit?', 'How does cholesterol act on mobility in animal membranes?'), right: L('Es dämpft: bei Wärme zäher, bei Kälte weniger starr geordnet.', 'It buffers: stiffer in warmth, less rigidly ordered in the cold.'), wrong: [L('Es macht die Membran immer flüssiger.', 'It always makes the membrane more fluid.'), L('Es macht die Membran immer fest.', 'It always makes the membrane solid.'), L('Es hat keinen Einfluss.', 'It has no effect.')], why: L('Das starre Ringsystem liegt zwischen den Schwänzen.', 'The rigid ring system sits between the tails.') },
  { q: L('Was zeigt der Versuch von Frye und Edidin, bei dem sich Proteine zweier Zellen vermischen?', 'What does the Frye and Edidin experiment show, where proteins of two cells mix?'), right: L('Proteine können sich in der Membran seitlich bewegen.', 'Proteins can move sideways within the membrane.'), wrong: [L('Proteine springen ständig von einer Lage in die andere.', 'Proteins constantly jump from one layer to the other.'), L('Die Membran besteht nur aus Proteinen.', 'The membrane consists only of proteins.'), L('Die Membran ist eine feste Haut.', 'The membrane is a solid skin.')], why: L('Bei niedriger Temperatur vermischen sie sich kaum.', 'At low temperature they hardly mix.') },
];

const BETE: readonly Pair[] = [
  { q: L('Warum wird das Wasser bei Rote-Bete-Würfeln ab etwa 60 °C stark rot?', 'Why does the water with beetroot cubes turn strongly red from about 60 °C?'), right: L('Hitze schädigt die Membranen samt Proteinen; der rote Farbstoff kann austreten.', 'Heat damages the membranes and their proteins; the red dye can leak out.'), wrong: [L('Der Farbstoff entsteht erst durch Wärme.', 'The dye only forms by heat.'), L('Das Wasser löst die Zellwand vollständig auf.', 'The water dissolves the cell wall completely.'), L('Die Zellen pumpen mehr Farbstoff hinaus, weil sie schneller leben.', 'The cells pump more dye out because they live faster.')], why: L('Der Farbstoff Betanin liegt in der Vakuole und müsste durch Vakuolenmembran und Zellmembran.', 'The dye betanin sits in the vacuole and has to cross the vacuole membrane and cell membrane.') },
  { q: L('Welche Größe wird beim Rote-Bete-Versuch verändert?', 'Which quantity is changed in the beetroot experiment?'), right: L('die Temperatur des Wassers', 'the temperature of the water'), wrong: [L('die Farbe der Rübe', 'the colour of the beet'), L('die Form des Würfels', 'the shape of the cube'), L('die Art des Farbstoffs', 'the kind of dye')], why: L('Würfelgröße, Wassermenge und Zeit bleiben gleich.', 'Cube size, amount of water and time stay the same.') },
];

const AKTIV: readonly Pair[] = [
  { q: L('Welcher Vorgang ist aktiver Transport und verbraucht ATP?', 'Which process is active transport and uses ATP?'), right: L('Die Natrium-Kalium-Pumpe bringt Na⁺ hinaus, obwohl außen schon viel Na⁺ ist.', 'The sodium-potassium pump moves Na⁺ out although there is already much Na⁺ outside.'), wrong: [L('O₂ diffundiert in die Zelle.', 'O₂ diffuses into the cell.'), L('K⁺ strömt durch einen Kanal nach außen.', 'K⁺ flows out through a channel.'), L('Glucose geht über einen Carrier entlang ihres Gefälles.', 'Glucose passes a carrier down its gradient.')], why: L('Nur hier geht es gegen das Konzentrationsgefälle.', 'Only here it goes against the concentration gradient.') },
  { q: L('Was passiert, wenn einer Zelle das ATP ausgeht?', 'What happens when a cell runs out of ATP?'), right: L('Die Pumpe steht; die Unterschiede von Na⁺ und K⁺ gleichen sich nach und nach aus.', 'The pump stops; the differences in Na⁺ and K⁺ gradually even out.'), wrong: [L('Sauerstoff kann nicht mehr diffundieren.', 'Oxygen can no longer diffuse.'), L('Die Doppelschicht zerfällt sofort.', 'The bilayer falls apart at once.'), L('Alle Kanäle pumpen nun selbst.', 'All channels start pumping.')], why: L('Durch Kanäle fließen Ionen entlang des Gefälles, ohne Pumpe wird er nicht erneuert.', 'Ions flow down the gradient through channels; without the pump it is not restored.') },
];

const YEAR_ASK: readonly { year: Year; finding: keyof typeof FINDING_TEXT }[] = [
  { year: '1925', finding: 'spannung' },
  { year: '1935', finding: 'gefrier' },
  { year: '1972', finding: 'misch' },
  { year: '1935', finding: 'wasser' },
  { year: '1925', finding: 'film' },
];

const PARTS_ASKED = PARTS;

export const makeTask = taskMaker<TaskKind, TaskFigure>(KINDS, (kind, { r, round, n, choice, numeric }) => {
  const ask = (list: readonly Pair[], figure?: TaskFigure) => {
    const p = list[round % list.length]!;
    return choice(p.q, p.right, p.wrong, p.why, {}, figure);
  };
  switch (kind) {
    case 'teil': {
      const id = PARTS_ASKED[(round * 5 + 2) % PARTS_ASKED.length]!;
      const others = mix(r, PARTS_ASKED.filter((x) => x !== id)).slice(0, 3);
      return choice(L(`Welches Bauteil ist gemeint? „${PART_TEXT[id].de}“`, `Which part is meant? “${PART_TEXT[id].en}”`), PART[id], others.map((x) => PART[x]), L(`${PART[id].de}: ${PART_TEXT[id].de}`, `${PART[id].en}: ${PART_TEXT[id].en}`), { id });
    }
    case 'lipid':
      return ask(LIPID, { pic: 'lipid' });
    case 'struktur':
      return ask(STRUCT, { pic: 'lipid' });
    case 'weg':
      return ask(WAY, { pic: 'mosaik' });
    case 'gefaelle': {
      const hi = pick(r, [12, 16, 20]);
      const lo = pick(r, [2, 4, 6]);
      const inward = (n + round) % 2 === 0;
      const a = inward ? hi : lo;
      const i = inward ? lo : hi;
      const dir = inward ? L('nach innen', 'into the cell') : L('nach außen', 'out of the cell');
      const other = inward ? L('nach außen', 'out of the cell') : L('nach innen', 'into the cell');
      return choice(
        L(`Außen sind ${a} Teilchen O₂, innen ${i} (gleiche Volumina). In welche Richtung läuft der Netto-Transport?`, `There are ${a} O₂ particles outside and ${i} inside (equal volumes). Which way does the net transport go?`),
        dir,
        [other, L('in keine Richtung', 'in neither direction'), L('nur mit ATP möglich', 'only possible with ATP')],
        L(`Netto vom Ort höherer zum Ort niedrigerer Konzentration: ${dir.de}.`, `Net from higher to lower concentration: ${dir.en}.`),
        { a, i, inward: inward ? 1 : 0 },
      );
    }
    case 'pumpe': {
      const atp = pick(r, [2, 3, 4, 5, 10, 20]);
      const k = (round % 2 === 0 ? 'na' : 'k') as 'na' | 'k';
      const per = k === 'na' ? PUMP.naOut : PUMP.kIn;
      const q = k === 'na'
        ? L(`Die Natrium-Kalium-Pumpe spaltet ${atp} ATP. Wie viele Na⁺-Ionen bringt sie hinaus?`, `The sodium-potassium pump splits ${atp} ATP. How many Na⁺ ions does it move out?`)
        : L(`Die Natrium-Kalium-Pumpe spaltet ${atp} ATP. Wie viele K⁺-Ionen bringt sie hinein?`, `The sodium-potassium pump splits ${atp} ATP. How many K⁺ ions does it move in?`);
      return numeric(q, atp * per, 0, '', L(`${atp} · ${per} = ${atp * per}`, `${atp} · ${per} = ${atp * per}`), { atp, per }, { pic: 'pumpe' });
    }
    case 'modell': {
      const q = YEAR_ASK[(round + 1) % YEAR_ASK.length]!;
      const v = FITS[q.finding][q.year];
      const right = VERDICT[v];
      const wrong = (['ja', 'nein', 'offen'] as const).filter((x) => x !== v).map((x) => VERDICT[x]);
      return choice(
        L(`Befund: ${FINDING_TEXT[q.finding].de} Wie steht er zum Modell „${MODEL_NAME[q.year].de}“?`, `Finding: ${FINDING_TEXT[q.finding].en} How does it relate to the model “${MODEL_NAME[q.year].en}”?`),
        right,
        [...wrong, L('Das Modell ist damit bewiesen.', 'This proves the model.')],
        L(`Der Befund: ${right.de}. Ein passender Befund beweist ein Modell nicht.`, `The finding: ${right.en}. A fitting finding does not prove a model.`),
        { year: q.year, finding: q.finding },
        { pic: q.year },
      );
    }
    case 'mobil':
      return ask(MOBIL, { pic: 'mosaik' });
    case 'bete':
      return ask(BETE, { pic: 'versuch' });
    case 'lipidweg': {
      const s = pick(r, [1, 4, 9, 25, 100]);
      const x = way(s);
      return numeric(L(`Ein Lipid bewegt sich in der Schicht mit D = 1 µm²/s. Wie weit kommt es im Mittel in ${s} s? Rechne mit x = √(4·D·t).`, `A lipid moves in the layer with D = 1 µm²/s. How far does it get on average in ${s} s? Use x = √(4·D·t).`), x, 0.05, 'µm', L(`√(4 · 1 · ${s}) = ${x} µm`, `√(4 · 1 · ${s}) = ${x} µm`), { s }, { pic: 'lipid' });
    }
    case 'blaeschen': {
      const total = pick(r, [48, 56, 64]);
      const q = vesicle(total);
      return numeric(L(`Ein Modellbläschen besteht aus ${total} Lipiden. Außen liegen ${q.outer}. Wie viele liegen in der inneren Lage?`, `A model vesicle consists of ${total} lipids. ${q.outer} are on the outside. How many are in the inner layer?`), q.inner, 0, '', L(`${total} − ${q.outer} = ${q.inner}. Innen ist weniger Platz.`, `${total} − ${q.outer} = ${q.inner}. There is less room inside.`), { total, outer: q.outer }, { pic: 'lipid' });
    }
    case 'aktiv':
      return ask(AKTIV, { pic: 'pumpe' });
  }
});
