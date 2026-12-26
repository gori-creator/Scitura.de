/**
 * Begriffsfragen zum Üben: Kräftegleichgewicht gegen Wechselwirkungspaar und
 * typische Fehlvorstellungen. Jede Frage hat eine richtige Antwort und eine
 * Begründung für beide Sprachen.
 */
import type { Loc } from './model';

export interface Concept {
  q: Loc;
  right: Loc;
  wrong: readonly [Loc, Loc] | readonly [Loc, Loc, Loc];
  why: Loc;
}

const L = (de: string, en: string): Loc => ({ de, en });

/** Platz 7: Welche Kräfte sind ein Wechselwirkungspaar, welche ein Gleichgewicht? */
export const BALANCE_ITEMS: readonly Concept[] = [
  {
    q: L('Ein Apfel liegt ruhig auf dem Tisch. Welche Kraft ist die Gegenkraft (Wechselwirkungskraft) zur Gewichtskraft des Apfels?', 'An apple rests on a table. Which force is the reaction to the weight of the apple?'),
    right: L('Die Kraft, mit der der Apfel die Erde anzieht', 'The force with which the apple pulls on the Earth'),
    wrong: [L('Die Kraft des Tisches auf den Apfel', 'The force of the table on the apple'), L('Die Kraft, mit der der Apfel auf den Tisch drückt', 'The force with which the apple presses on the table')],
    why: L('Wechselwirkungskräfte gehören zu genau einem Paar von Körpern: Erde zieht Apfel, also zieht Apfel die Erde.', 'Action and reaction belong to one pair of bodies: the Earth pulls the apple, so the apple pulls the Earth.'),
  },
  {
    q: L('Auf einen ruhenden Apfel wirken die Gewichtskraft und die Kraft des Tisches. Was ist das?', 'The weight and the force of the table act on a resting apple. What are they?'),
    right: L('Ein Kräftegleichgewicht an einem Körper', 'Balanced forces on one body'),
    wrong: [L('Ein Wechselwirkungspaar (actio und reactio)', 'An action–reaction pair'), L('Zwei Kräfte, die auf verschiedene Körper wirken', 'Two forces acting on different bodies')],
    why: L('Beide Kräfte wirken auf den Apfel. Ein Wechselwirkungspaar wirkt immer auf zwei verschiedene Körper.', 'Both forces act on the apple. An action–reaction pair always acts on two different bodies.'),
  },
  {
    q: L('Eine Lampe hängt an einer Schnur. Welche zwei Kräfte halten sich an der Lampe das Gleichgewicht?', 'A lamp hangs on a cord. Which two forces are balanced at the lamp?'),
    right: L('Gewichtskraft der Lampe und Zugkraft der Schnur auf die Lampe', 'The weight of the lamp and the pull of the cord on the lamp'),
    wrong: [L('Zugkraft der Schnur auf die Lampe und Zugkraft der Lampe auf die Schnur', 'The pull of the cord on the lamp and of the lamp on the cord'), L('Gewichtskraft der Lampe und Anziehung der Lampe auf die Erde', 'The weight of the lamp and the pull of the lamp on the Earth')],
    why: L('Nur zwei Kräfte auf denselben Körper können sich aufheben. Die anderen Paare sind Wechselwirkungen.', 'Only two forces on the same body can cancel. The other pairs are interactions.'),
  },
  {
    q: L('Beim Gehen drückt dein Fuß den Boden nach hinten. Welche Kraft treibt dich nach vorn?', 'When you walk, your foot pushes the ground backwards. Which force drives you forwards?'),
    right: L('Die Kraft des Bodens auf deinen Fuß nach vorn', 'The forward force of the ground on your foot'),
    wrong: [L('Die Kraft deines Fußes auf den Boden', 'The force of your foot on the ground'), L('Deine eigene Gewichtskraft', 'Your own weight')],
    why: L('Beschleunigen kann dich nur eine Kraft, die auf dich wirkt. Das ist die Gegenkraft des Bodens.', 'Only a force acting on you can accelerate you. That is the reaction force of the ground.'),
  },
];

/** Platz 10: typische Fehlvorstellungen. */
export const MYTH_ITEMS: readonly Concept[] = [
  {
    q: L('Ein Erwachsener (80 kg) und ein Kind (30 kg) stoßen sich auf Rollbrettern voneinander ab. Welche Aussage stimmt?', 'An adult (80 kg) and a child (30 kg) on skateboards push off from each other. Which statement is true?'),
    right: L('Beide Kräfte sind gleich groß; das Kind wird stärker beschleunigt.', 'Both forces are equal; the child accelerates more.'),
    wrong: [L('Der Schwerere drückt stärker.', 'The heavier one pushes harder.'), L('Nur wer selbst drückt, übt eine Kraft aus.', 'Only the one who pushes exerts a force.')],
    why: L('Die Kräfte zwischen zwei Körpern sind immer gleich groß. Unterschiedlich sind die Beschleunigungen a = F : m.', 'The forces between two bodies are always equal. The accelerations a = F / m differ.'),
  },
  {
    q: L('Eine Raumsonde fliegt weit weg von allen Himmelskörpern ohne Antrieb. Was passiert?', 'A space probe flies far from all planets with its engine off. What happens?'),
    right: L('Sie fliegt geradlinig mit gleichbleibendem Tempo weiter.', 'It keeps flying straight at a constant speed.'),
    wrong: [L('Sie wird langsamer und bleibt stehen.', 'It slows down and stops.'), L('Sie braucht ständig Kraft, um weiterzufliegen.', 'It needs a constant force to keep moving.')],
    why: L('Ohne Kraft ändert sich der Bewegungszustand nicht (Trägheitsgesetz). Auf der Erde bremsen Reibung und Luft.', 'Without a force the motion does not change (law of inertia). On Earth friction and air do the braking.'),
  },
  {
    q: L('Warum heben sich actio und reactio nicht auf, obwohl sie gleich groß und entgegengesetzt sind?', 'Why do action and reaction not cancel although they are equal and opposite?'),
    right: L('Weil sie an verschiedenen Körpern angreifen', 'Because they act on different bodies'),
    wrong: [L('Weil eine von beiden etwas später wirkt', 'Because one of them acts a little later'), L('Weil eine von beiden immer etwas größer ist', 'Because one of them is always slightly bigger')],
    why: L('Aufheben können sich nur Kräfte, die am selben Körper angreifen.', 'Only forces acting on the same body can cancel.'),
  },
  {
    q: L('Ein Traktor zieht einen Anhänger. Der Anhänger zieht den Traktor genauso stark zurück. Warum fährt das Gespann trotzdem an?', 'A tractor pulls a trailer and the trailer pulls back just as hard. Why can they still start moving?'),
    right: L('Der Boden schiebt die Traktorreifen stärker nach vorn, als der Widerstand zurückhält.', 'The ground pushes the tractor tyres forwards harder than the resistance holds back.'),
    wrong: [L('Der Traktor zieht stärker, als der Anhänger zurückzieht.', 'The tractor pulls harder than the trailer pulls back.'), L('Die Kraft des Anhängers wirkt erst nach dem Anfahren.', 'The force of the trailer only acts after starting.')],
    why: L('Für das ganze Gespann zählen nur die äußeren Kräfte: Boden nach vorn, Widerstand nach hinten.', 'For the whole team only external forces count: ground forwards, resistance backwards.'),
  },
  {
    q: L('Ein Auto fährt mit 100 km/h geradeaus, das Tempo bleibt gleich. Wie groß ist die resultierende Kraft?', 'A car drives straight at a constant 100 km/h. How big is the resultant force?'),
    right: L('Null', 'Zero'),
    wrong: [L('So groß wie die Antriebskraft', 'As big as the driving force'), L('Sie zeigt in Fahrtrichtung.', 'It points in the direction of travel.')],
    why: L('Gleiches Tempo geradeaus heißt a = 0, also F_res = m · a = 0. Antrieb und Widerstand halten sich das Gleichgewicht.', 'Constant speed in a straight line means a = 0, so F_res = m · a = 0. Drive and resistance balance.'),
  },
];
