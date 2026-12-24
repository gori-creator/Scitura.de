/** Begriffsaufgaben: jeweils eine richtige Antwort und zwei typische Irrtümer. */
import type { ImageKey } from './tiles';

export interface Txt {
  de: string;
  en: string;
}
export const txt = (de: string, en: string): Txt => ({ de, en });

export interface Concept {
  q: Txt;
  right: Txt;
  wrong: [Txt, Txt];
  why: Txt;
  photo: ImageKey;
  extra: [ImageKey, ImageKey];
}

export const CONCEPTS_BASIC: readonly Concept[] = [
  {
    q: txt('Du drückst den Daumen vor die Öffnung eines Gartenschlauchs, der Hahn bleibt gleich weit offen. Was passiert?', 'You press your thumb over the end of a garden hose while the tap stays as it is. What happens?'),
    right: txt('Durch die kleinere Öffnung fließt das Wasser schneller', 'Through the smaller opening the water flows faster'),
    wrong: [txt('Vor dem Daumen staut es sich und fließt danach langsamer', 'It piles up behind your thumb and then flows more slowly'), txt('Aus dem Schlauch kommt jetzt viel mehr Wasser', 'Much more water now comes out of the hose')],
    why: txt('Was in den Schlauch hineinfließt, muss auch hinaus. Bei kleinerer Öffnung geht das nur mit höherer Geschwindigkeit. Mehr Wasser wird es dadurch nicht.', 'What flows into the hose must come out again. With a smaller opening that only works at higher speed. It does not become more water.'),
    photo: 'schlauch',
    extra: ['hahn', 'eimer'],
  },
  {
    q: txt('Ein Rohr wird in der Mitte enger. Wo ist der Druck am kleinsten (Reibung weggelassen)?', 'A pipe narrows in the middle. Where is the pressure lowest (ignoring friction)?'),
    right: txt('In der engen Stelle, weil das Wasser dort am schnellsten ist', 'In the narrow part, where the water is fastest'),
    wrong: [txt('In der engen Stelle ist er am größten, weil sich das Wasser dort staut', 'It is highest in the narrow part because the water piles up there'), txt('Überall gleich, das Wasser ist ja dasselbe', 'The same everywhere, it is the same water')],
    why: txt('Damit das Wasser in die Engstelle hinein schneller wird, muss hinten weniger Druck sein als vorn. Der kleine Druck ist die Folge der Beschleunigung.', 'For the water to speed up into the narrow part, the pressure ahead must be lower than behind. The low pressure comes with the acceleration.'),
    photo: 'rohr',
    extra: ['pumpe', 'schlauch'],
  },
  {
    q: txt('Drei gleiche Löcher sind unten, in der Mitte und oben in eine volle Flasche gebohrt (unten steht sie auf dem Tisch). Welcher Strahl kommt am schnellsten heraus?', 'Three equal holes are drilled near the bottom, middle and top of a full bottle standing on a table. Which jet comes out fastest?'),
    right: txt('Der unterste, dort liegt die höchste Wassersäule darüber', 'The lowest one, it has the tallest column of water above it'),
    wrong: [txt('Der oberste, dort ist das Wasser leichter', 'The top one, the water is lighter there'), txt('Alle gleich, es ist dieselbe Flasche', 'All the same, it is the same bottle')],
    why: txt('Je mehr Wasser über dem Loch steht, desto größer ist dort der Druck. Am weitesten fliegt aber nicht unbedingt der unterste Strahl.', 'The more water above the hole, the greater the pressure there. The lowest jet does not necessarily travel farthest, though.'),
    photo: 'lochflasche',
    extra: ['tank', 'glas'],
  },
  {
    q: txt('Warum fährt ein Radfahrer im Rennen gern dicht hinter einem anderen?', 'Why does a cyclist in a race like to ride close behind another one?'),
    right: txt('Im Windschatten ist die Luft schon in Bewegung, der Widerstand ist kleiner', 'In the slipstream the air is already moving, so the drag is smaller'),
    wrong: [txt('Damit er nicht so schwer ist', 'So that he is not as heavy'), txt('Weil die Straße dort glatter ist', 'Because the road is smoother there')],
    why: txt('Der Luftwiderstand hängt davon ab, wie schnell die Luft am Fahrer vorbeiströmt. Hinter einem anderen ist dieser Unterschied kleiner.', 'Drag depends on how fast the air moves past the rider. Behind another one this difference is smaller.'),
    photo: 'rennrad',
    extra: ['fahrrad', 'lkw'],
  },
  {
    q: txt('Wie bekommt ein Flugzeugflügel eine Kraft nach oben?', 'How does a wing get an upward force?'),
    right: txt('Er lenkt Luft nach unten um, dabei entsteht oben weniger Druck als unten', 'It deflects air downwards, with lower pressure above than below'),
    wrong: [txt('Oben ist der Weg länger, und die Luft muss gleichzeitig mit der unteren ankommen', 'The path is longer on top and the air must arrive together with the lower air'), txt('Er ist leichter als die Luft', 'It is lighter than air')],
    why: txt('Die Luft muss nicht gleichzeitig ankommen. Entscheidend ist: Die Luft wird nach unten gelenkt, und die Druckverteilung am Flügel drückt ihn nach oben. Beides gehört zusammen.', 'The air does not have to arrive at the same time. What matters: the air is turned downwards and the pressure distribution pushes the wing up. Both belong together.'),
    photo: 'flugzeug',
    extra: ['segler', 'profil'],
  },
  {
    q: txt('Wo siehst du eine Strömung, die erst ruhig und dann verwirbelt ist?', 'Where do you see a flow that is calm at first and then swirls?'),
    right: txt('Im Rauch, der über einer ausgeblasenen Kerze aufsteigt', 'In the smoke rising from a blown-out candle'),
    wrong: [txt('In einem Honigfaden, der langsam vom Löffel läuft', 'In a thread of honey slowly running off a spoon'), txt('In stehendem Wasser in einem Glas', 'In still water in a glass')],
    why: txt('Der Rauch steigt zuerst als glatter Faden auf und zerfällt weiter oben in Wirbel. Honig ist sehr zäh und bleibt ruhig.', 'The smoke first rises as a smooth thread and breaks into eddies higher up. Honey is very viscous and stays smooth.'),
    photo: 'rauch',
    extra: ['honig', 'glas'],
  },
];

export const CONCEPTS_ADVANCED: readonly Concept[] = [
  {
    q: txt('Welche Voraussetzung gehört NICHT zur Bernoulli-Gleichung in ihrer einfachen Form?', 'Which assumption does NOT belong to Bernoulli’s equation in its simple form?'),
    right: txt('Das Rohr muss rund sein', 'The pipe must be circular'),
    wrong: [txt('Keine nennenswerte Reibung', 'No significant friction'), txt('Gleichbleibende Dichte und stationäre Strömung entlang einer Stromlinie', 'Constant density and steady flow along a streamline')],
    why: txt('Die Form des Querschnitts ist egal. Nötig sind: reibungsfrei, inkompressibel, stationär, entlang einer Stromlinie.', 'The shape of the cross-section does not matter. Needed: no friction, incompressible, steady, along a streamline.'),
    photo: 'rohr',
    extra: ['schlauch', 'pumpe'],
  },
  {
    q: txt('Ein symmetrisches Profil ohne Wölbung bekommt Auftrieb, wenn …', 'A symmetric airfoil without camber gets lift when …'),
    right: txt('… es schräg angestellt angeströmt wird', '… the air meets it at an angle'),
    wrong: [txt('… es nie, denn Auftrieb braucht eine gewölbte Oberseite', '… never, because lift needs a curved upper side'), txt('… es besonders dick ist', '… it is especially thick')],
    why: txt('Ein Anstellwinkel reicht: Die Luft wird nach unten umgelenkt. Kunstflugzeuge haben oft fast symmetrische Profile und fliegen auch auf dem Rücken.', 'An angle of attack is enough: the air is turned downwards. Aerobatic planes often have almost symmetric profiles and fly upside down.'),
    photo: 'profil',
    extra: ['flugzeug', 'windkanal'],
  },
  {
    q: txt('Zwei Teilchen starten vorn am Flügel gemeinsam, eines oben, eines unten. Was zeigt die Rechnung?', 'Two particles start together in front of a wing, one above and one below. What does the calculation show?'),
    right: txt('Das obere ist früher hinten, sie treffen sich nicht wieder', 'The upper one gets to the back first; they do not meet again'),
    wrong: [txt('Beide kommen gleichzeitig an, deshalb muss das obere schneller sein', 'Both arrive together, so the upper one must be faster'), txt('Das untere ist früher hinten, weil sein Weg kürzer ist', 'The lower one arrives first because its path is shorter')],
    why: txt('Es gibt kein Gesetz, das gleiche Laufzeit verlangt. Die Zirkulation um den Flügel macht die Luft oben deutlich schneller.', 'No law demands equal travel times. The circulation around the wing makes the air on top considerably faster.'),
    photo: 'windkanal',
    extra: ['profil', 'segler'],
  },
  {
    q: txt('Warum bricht der Auftrieb bei sehr großem Anstellwinkel ein?', 'Why does the lift collapse at a very large angle of attack?'),
    right: txt('Die Strömung löst sich auf der Oberseite ab und verwirbelt', 'The flow separates from the upper side and turns into eddies'),
    wrong: [txt('Die Luft wird dann dünner', 'The air gets thinner then'), txt('Der Flügel wird dabei schwerer', 'The wing gets heavier')],
    why: txt('Gegen den starken Druckanstieg auf der Oberseite kann die Luft nahe der Oberfläche nicht mehr folgen.', 'Against the strong pressure rise on the upper side the air near the surface can no longer follow.'),
    photo: 'segler',
    extra: ['profil', 'drachen'],
  },
  {
    q: txt('Zwei Rohre werden mit derselben Geschwindigkeit durchströmt. Was kann den Unterschied zwischen ruhiger und verwirbelter Strömung ausmachen?', 'Two pipes carry flow at the same speed. What can make the difference between smooth and swirling flow?'),
    right: txt('Durchmesser und Zähigkeit, zusammen mit der Geschwindigkeit', 'Diameter and viscosity, together with the speed'),
    wrong: [txt('Nur die Geschwindigkeit, also gibt es keinen Unterschied', 'Only the speed, so there is no difference'), txt('Die Farbe und das Material des Rohrs allein', 'Only the colour and material of the pipe')],
    why: txt('Die Reynolds-Zahl verbindet Geschwindigkeit, Durchmesser und Zähigkeit. Sie entscheidet, nicht die Geschwindigkeit allein.', 'The Reynolds number combines speed, diameter and viscosity. It decides, not the speed alone.'),
    photo: 'honig',
    extra: ['oel', 'rauch'],
  },
  {
    q: txt('Woran erkennt man bei einer Wasserstrahlpumpe, dass in der Düse Unterdruck herrscht?', 'How can you tell that a water jet pump has low pressure in its nozzle?'),
    right: txt('Über den Seitenstutzen wird Luft angesaugt, weil außen der höhere Druck sie hineindrückt', 'Air is drawn in through the side tube because the higher outside pressure pushes it in'),
    wrong: [txt('Das Wasser zieht die Luft wie ein Seil an', 'The water pulls the air like a rope'), txt('Die Luft strömt von selbst dorthin, wo es nass ist', 'Air moves by itself to wherever it is wet')],
    why: txt('Ein Unterdruck zieht nicht. Der größere Luftdruck außen schiebt die Luft in die Stelle mit dem kleineren Druck.', 'Low pressure does not pull. The higher air pressure outside pushes the air into the region of lower pressure.'),
    photo: 'strahlpumpe',
    extra: ['spruehflasche', 'pumpe'],
  },
];
