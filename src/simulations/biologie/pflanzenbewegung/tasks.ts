/** Übungsaufgaben „Pflanzen bewegen sich“: sieben Arten je Niveau. */
import { L, num, taskMaker, type BiText, type Level } from '../../../sim-core/bio';
import { bendAngle, darkShare, DIGEST, lengthDiff, THICK, WINDOW } from './model';

export type TaskKind =
  | 'art' | 'seite' | 'spitze' | 'schwer' | 'mimose' | 'reize' | 'ranke'
  | 'winkel' | 'laenge' | 'went' | 'folgerung' | 'drehen' | 'abstand' | 'tulpe';
export const KINDS: Record<Level, readonly TaskKind[]> = {
  grund: ['art', 'seite', 'spitze', 'schwer', 'mimose', 'reize', 'ranke'],
  erhoeht: ['winkel', 'laenge', 'went', 'folgerung', 'drehen', 'abstand', 'tulpe'],
};
export type TaskFigure = { pic: 'cressSide' | 'tulipShut' | 'tulipOpen' | 'flytrap' | 'pea' | 'cressUp' | 'pot' };

interface Pair {
  q: BiText;
  right: BiText;
  wrong: readonly BiText[];
  why: BiText;
  pic?: TaskFigure['pic'];
}

const GROW = L('durch ungleiches Wachstum', 'by unequal growth');
const PRESS = L('durch Änderung des Drucks in Zellen', 'by a change of pressure in cells');
const HEART = L('durch Muskeln', 'by muscles');
const NERVE = L('durch Nerven und Gehirn', 'by nerves and brain');

const ART: readonly Pair[] = [
  { pic: 'cressSide', q: L('Kresse krümmt sich zum Fenster. Wie kommt die Bewegung zustande?', 'Cress bends towards the window. How does the movement come about?'), right: GROW, wrong: [PRESS, HEART, NERVE], why: L('Die Schattenseite streckt sich stärker als die Lichtseite.', 'The shaded side stretches more than the lit side.') },
  { q: L('Die Mimose klappt nach einer Berührung in wenigen Sekunden zusammen. Wodurch?', 'After a touch the mimosa folds within seconds. How?'), right: PRESS, wrong: [GROW, HEART, NERVE], why: L('Zellen im Gelenk verlieren Wasser, der Druck fällt. So schnell kann Wachstum das nicht.', 'Cells in the joint lose water and pressure drops. Growth could not be that fast.') },
  { pic: 'tulipOpen', q: L('Eine Tulpe öffnet sich im warmen Zimmer. Wodurch vor allem?', 'A tulip opens in a warm room. Mainly how?'), right: GROW, wrong: [PRESS, HEART, NERVE], why: L('Die Innenseite der Blütenblätter wächst bei Wärme schneller.', 'The inner side of the petals grows faster when it is warm.') },
];

const SEITE: readonly Pair[] = [
  { q: L('Licht kommt von rechts. Welche Seite des Keimlings streckt sich stärker?', 'Light comes from the right. Which side of the seedling stretches more?'), right: L('die linke Seite (Schattenseite)', 'the left side (shaded side)'), wrong: [L('die rechte Seite (Lichtseite)', 'the right side (lit side)'), L('beide gleich', 'both equally'), L('keine, er verkürzt sich', 'neither, it gets shorter')], why: L('Die längere Seite liegt außen in der Kurve, also auf der Schattenseite.', 'The longer side is on the outside of the curve, that is the shaded side.') },
  { q: L('Ein Keimling ist nach links gekrümmt. Welche Seite ist länger?', 'A seedling is bent to the left. Which side is longer?'), right: L('die rechte Seite', 'the right side'), wrong: [L('die linke Seite', 'the left side'), L('beide gleich lang', 'both the same length'), L('Das kann man nie sagen.', 'You can never tell.')], why: L('Die Außenseite einer Kurve ist länger.', 'The outside of a curve is longer.') },
];

const TIP: readonly Pair[] = [
  { q: L('Die Spitze eines Keimlings wird abgeschnitten, Licht kommt von rechts. Was passiert?', 'The tip of a seedling is cut off, light comes from the right. What happens?'), right: L('Er krümmt sich nicht.', 'It does not bend.'), wrong: [L('Er krümmt sich zum Licht.', 'It bends towards the light.'), L('Er krümmt sich vom Licht weg.', 'It bends away from the light.'), L('Er krümmt sich besonders stark zum Licht.', 'It bends especially strongly towards the light.')], why: L('Die Spitze wird für die Antwort gebraucht (Darwin).', 'The tip is needed for the response (Darwin).') },
  { q: L('Die Spitze trägt eine lichtdichte Kappe. Was passiert bei Licht von rechts?', 'The tip wears a lightproof cap. What happens with light from the right?'), right: L('Er krümmt sich nicht.', 'It does not bend.'), wrong: [L('Er krümmt sich zum Licht.', 'It bends towards the light.'), L('Er krümmt sich vom Licht weg.', 'It bends away from the light.'), L('Nur die Kappe krümmt sich.', 'Only the cap bends.')], why: L('Die Spitze nimmt das Licht auf; die Kappe verhindert das.', 'The tip takes up the light; the cap prevents this.') },
];

const GRAV: readonly Pair[] = [
  { pic: 'pot', q: L('Ein Topf mit Keimling liegt auf der Seite. Was geschieht nach einiger Zeit?', 'A pot with a seedling lies on its side. What happens after a while?'), right: L('Der Spross biegt nach oben, die Wurzel nach unten.', 'The shoot bends up, the root down.'), wrong: [L('Spross und Wurzel biegen beide nach oben.', 'Shoot and root both bend up.'), L('Der Spross biegt nach unten, die Wurzel nach oben.', 'The shoot bends down, the root up.'), L('Nichts ändert sich.', 'Nothing changes.')], why: L('Auxin reichert sich unten an: Es hemmt die Streckung der Wurzel und fördert sie im Spross.', 'Auxin collects on the lower side: it slows stretching in the root and speeds it up in the shoot.') },
  { q: L('Welche Teilchen in der Wurzelspitze sinken nach unten und zeigen so „wo unten ist“?', 'Which particles in the root tip sink down and so show “where down is”?'), right: L('Stärkekörner', 'starch grains'), wrong: [L('Chlorophyllkörner', 'chlorophyll grains'), L('Wassertropfen', 'water droplets'), L('Zellkerne aus Holz', 'nuclei made of wood')], why: L('Die Stärkekörner in der Wurzelhaube sind schwer und sammeln sich unten.', 'The starch grains in the root cap are heavy and collect at the bottom.') },
];

const MIMOSE: readonly Pair[] = [
  { q: L('Warum sinkt der Blattstiel der Mimose nach einer Berührung?', 'Why does the leaf stalk of the mimosa sink after a touch?'), right: L('Zellen an der Unterseite des Gelenks verlieren Wasser.', 'Cells on the lower side of the joint lose water.'), wrong: [L('Muskeln im Stiel ziehen ihn nach unten.', 'Muscles in the stalk pull it down.'), L('Der Stiel wächst unten sehr schnell weiter.', 'The stalk grows very fast on the lower side.'), L('Die Blätter werden durch Wasser schwerer.', 'The leaves get heavier with water.')], why: L('Ohne Innendruck werden die Zellen schlaff.', 'Without pressure the cells go limp.') },
];

const STIM: readonly Pair[] = [
  { pic: 'flytrap', q: L('Wie viele Berührungen braucht die Venusfliegenfalle meist, um zuzuklappen?', 'How many touches does the Venus flytrap usually need to shut?'), right: L('zwei kurz nacheinander', 'two in quick succession'), wrong: [L('eine beliebige', 'any single one'), L('zwei mit einer Stunde Abstand', 'two an hour apart'), L('zehn mit je einem Tag Abstand', 'ten, one day apart')], why: L(`Zwei Reize innerhalb von etwa ${WINDOW} Sekunden, selten genügt einer.`, `Two stimuli within about ${WINDOW} seconds; rarely one is enough.`) },
];

const VINE: readonly Pair[] = [
  { pic: 'pea', q: L('Eine Ranke berührt einen Stab und wickelt sich herum. Was passiert an der Berührungsseite?', 'A tendril touches a stick and curls around it. What happens on the touched side?'), right: L('Sie wächst langsamer als die Gegenseite.', 'It grows more slowly than the opposite side.'), wrong: [L('Sie wächst schneller als die Gegenseite.', 'It grows faster than the opposite side.'), L('Sie stirbt sofort ab.', 'It dies at once.'), L('Sie wächst gar nicht, weil der Stab zieht.', 'It does not grow because the stick pulls.')], why: L('Die Innenseite wächst langsamer, die Außenseite länger; dazu wirkt der Zelldruck.', 'The inner side grows more slowly, the outer side longer; cell pressure helps too.') },
];

const FOLGE: readonly Pair[] = [
  { q: L('Die Spitze wird mit Gelatine dazwischen wieder aufgesetzt und der Keimling krümmt sich trotzdem. Was folgt daraus?', 'The tip is put back with gelatine in between and the seedling still bends. What follows?'), right: L('Von der Spitze wandert ein Stoff nach unten.', 'A substance moves down from the tip.'), wrong: [L('Nur Licht an der Wurzel zählt.', 'Only light on the root counts.'), L('Die Gelatine leitet Nerven.', 'The gelatine conducts nerves.'), L('Die Spitze ist unwichtig.', 'The tip does not matter.')], why: L('Ein Stoff kann durch Gelatine wandern, Zellen aber nicht (Boysen-Jensen).', 'A substance can pass through gelatine, cells cannot (Boysen-Jensen).') },
  { q: L('Ein Plättchen auf der Schattenseite verhindert die Krümmung, auf der Lichtseite nicht. Was folgt?', 'A plate on the shaded side prevents bending, on the lit side it does not. What follows?'), right: L('Der Stoff wandert auf der Schattenseite nach unten.', 'The substance moves down on the shaded side.'), wrong: [L('Der Stoff wandert auf der Lichtseite nach unten.', 'The substance moves down on the lit side.'), L('Das Licht geht durch das Plättchen verloren.', 'The light is lost through the plate.'), L('Die Schattenseite braucht gar keinen Stoff.', 'The shaded side needs no substance at all.')], why: L('Nur dort, wo der Weg frei ist, kommt der Wuchsstoff an.', 'The growth substance only arrives where the way is free.') },
];

const DREH: readonly Pair[] = [
  { q: L('Ein Keimling dreht sich langsam auf einer senkrechten Scheibe. Warum wachsen Wurzel und Spross gerade?', 'A seedling rotates slowly on a vertical disc. Why do root and shoot grow straight?'), right: L('Die Schwerkraft wirkt immer aus einer anderen Richtung, Stärkekörner kommen nicht zur Ruhe.', 'Gravity keeps coming from a different direction and the starch grains never settle.'), wrong: [L('Auf der Scheibe gibt es keine Schwerkraft mehr.', 'There is no gravity on the disc any more.'), L('Die Drehung stoppt jedes Wachstum.', 'Rotation stops all growth.'), L('Das Licht kommt dann von allen Seiten.', 'The light then comes from all sides.')], why: L('Die Schwerkraft bleibt, aber ihre Richtung mittelt sich im Pflanzenbezug heraus.', 'Gravity is still there, but its direction averages out relative to the plant.') },
];

const TULIP: readonly Pair[] = [
  { pic: 'tulipShut', q: L('Warum geht eine Tulpe nicht unbegrenzt oft auf und zu?', 'Why can a tulip not open and close for ever?'), right: L('Bei jedem Mal wachsen die Blütenblätter ein Stück.', 'Each time the petals grow a little.'), wrong: [L('Die Blüte verliert jedes Mal Wasser für immer.', 'The flower loses water for good each time.'), L('Die Muskeln der Blüte ermüden.', 'The flower muscles get tired.'), L('Bei Wärme fallen immer alle Blätter ab.', 'Warmth always makes all petals fall off.')], why: L('Öffnen und Schließen sind hier Wachstum: einmal innen, einmal außen.', 'Opening and closing are growth here: once on the inside, once on the outside.') },
];

export const makeTask = taskMaker<TaskKind, TaskFigure>(KINDS, (kind, { r, round, n, choice, numeric }) => {
  const ask = (list: readonly Pair[]) => {
    const p = list[round % list.length]!;
    return choice(p.q, p.right, p.wrong, p.why, {}, p.pic ? { pic: p.pic } : undefined);
  };
  const pickN = <T>(a: readonly T[]) => a[Math.floor(r() * a.length) % a.length]!;
  switch (kind) {
    case 'art':
      return ask(ART);
    case 'seite':
      return ask(SEITE);
    case 'spitze':
      return ask(TIP);
    case 'schwer':
      return ask(GRAV);
    case 'mimose':
      return ask(MIMOSE);
    case 'reize':
      return ask(STIM);
    case 'ranke':
      return ask(VINE);
    case 'winkel': {
      const diff = pickN([0.4, 0.5, 0.8, 1, 1.5, 2]);
      const thick = pickN([1.6, THICK, 2.5]);
      const x = bendAngle(diff, thick);
      return numeric(
        L(`Die Schattenseite ist um ${num(diff, 'de')} mm länger als die Lichtseite. Der Spross ist ${num(thick, 'de')} mm dick. Um wie viel Grad krümmt er sich? (Winkel = Unterschied : Dicke im Bogenmaß, eine Nachkommastelle)`, `The shaded side is ${num(diff, 'en')} mm longer than the lit side. The shoot is ${num(thick, 'en')} mm thick. By how many degrees does it bend? (angle = difference ÷ thickness in radians, one decimal)`),
        x,
        0.2,
        '°',
        L(`${num(diff, 'de')} : ${num(thick, 'de')} = ${num(diff / thick, 'de', 3)} (Bogenmaß); mal 180 : π ≈ ${num(x, 'de')}°`, `${num(diff, 'en')} ÷ ${num(thick, 'en')} = ${num(diff / thick, 'en', 3)} (radians); times 180 ÷ π ≈ ${num(x, 'en')}°`),
        { diff, thick },
        { pic: 'cressSide' },
      );
    }
    case 'laenge': {
      const deg = pickN([30, 45, 60, 90]);
      const x = lengthDiff(deg);
      return numeric(
        L(`Ein ${num(THICK, 'de')} mm dicker Spross ist um ${deg}° gekrümmt. Um wie viel mm ist die Außenseite länger? (zwei Nachkommastellen)`, `A shoot ${num(THICK, 'en')} mm thick is bent by ${deg}°. By how many mm is the outer side longer? (two decimals)`),
        x,
        0.02,
        'mm',
        L(`${deg}° = ${deg} · π : 180 ≈ ${num((deg * Math.PI) / 180, 'de', 3)}; mal ${num(THICK, 'de')} mm ≈ ${num(x, 'de', 2)} mm`, `${deg}° = ${deg} · π ÷ 180 ≈ ${num((deg * Math.PI) / 180, 'en', 3)}; times ${num(THICK, 'en')} mm ≈ ${num(x, 'en', 2)} mm`),
        { deg },
      );
    }
    case 'went': {
      const [dark, light] = [[57, 27], [60, 30], [45, 15], [66, 34], [52, 28]][(round + n) % 5]!;
      const x = darkShare(dark!, light!) * 100;
      return numeric(
        L(`Aus der dunklen Seite kommen ${dark} Einheiten Wuchsstoff, aus der hellen ${light} (nach dem Versuch von Went). Wie viel Prozent davon stammen von der dunklen Seite? (ganze Zahl)`, `The shaded side yields ${dark} units of growth substance, the lit side ${light} (after Went’s experiment). What percentage comes from the shaded side? (whole number)`),
        x,
        0.6,
        '%',
        L(`${dark} : (${dark} + ${light}) ≈ ${num(x, 'de', 0)} %`, `${dark} ÷ (${dark} + ${light}) ≈ ${num(x, 'en', 0)} %`),
        { dark: dark!, light: light! },
      );
    }
    case 'folgerung':
      return ask(FOLGE);
    case 'drehen':
      return ask(DREH);
    case 'abstand': {
      const dt = pickN([5, 10, 20, 45, 60]);
      const k = pickN([2, 3, DIGEST]);
      const yes = dt <= WINDOW;
      const right = !yes ? L('Die Falle bleibt offen.', 'The trap stays open.') : k >= DIGEST ? L('Sie klappt zu und beginnt zu verdauen.', 'It shuts and begins to digest.') : L('Sie klappt zu, verdaut aber noch nicht.', 'It shuts but does not digest yet.');
      const all = [L('Die Falle bleibt offen.', 'The trap stays open.'), L('Sie klappt zu, verdaut aber noch nicht.', 'It shuts but does not digest yet.'), L('Sie klappt zu und beginnt zu verdauen.', 'It shuts and begins to digest.'), L('Sie öffnet sich weiter.', 'It opens wider.')];
      return choice(
        L(`Im Modell zählt ein Fenster von ${WINDOW} s, Verdauung ab dem ${DIGEST}. Signal. ${k} Reize im Abstand von je ${dt} s: Was geschieht?`, `In the model the window is ${WINDOW} s and digestion starts with signal ${DIGEST}. ${k} stimuli, ${dt} s apart: what happens?`),
        right,
        all.filter((a) => a.de !== right.de),
        !yes ? L(`${dt} s ist länger als ${WINDOW} s: Der erste Reiz ist vergessen.`, `${dt} s is longer than ${WINDOW} s: the first stimulus is forgotten.`) : L(`${dt} s liegt im Fenster; ${k} Signale, Verdauung erst ab ${DIGEST}.`, `${dt} s is within the window; ${k} signals, digestion only from ${DIGEST}.`),
        { dt, k },
        { pic: 'flytrap' },
      );
    }
    case 'tulpe':
      return ask(TULIP);
  }
});
