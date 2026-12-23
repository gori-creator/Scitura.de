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
    q: txt('Welche Größe der Drehung entspricht der Masse bei der geradlinigen Bewegung?', 'Which rotational quantity corresponds to mass in straight-line motion?'),
    right: txt('Das Trägheitsmoment J', 'The moment of inertia J'),
    wrong: [txt('Das Drehmoment M', 'The torque M'), txt('Die Winkelgeschwindigkeit ω', 'The angular velocity ω')],
    why: txt('F = m·a entspricht M = J·α: J sagt, wie schwer sich ein Körper in Drehung versetzen lässt.', 'F = m·a corresponds to M = J·α: J tells how hard it is to set a body spinning.'),
    photo: 'schwungrad',
    extra: ['rad', 'wagenrad'],
  },
  {
    q: txt('Eine Person auf dem Drehstuhl zieht die Hanteln heran. Was bleibt (ohne Reibung) gleich?', 'A person on a swivel chair pulls the dumbbells in. What stays the same (no friction)?'),
    right: txt('Der Drehimpuls L', 'The angular momentum L'),
    wrong: [txt('Die Rotationsenergie', 'The rotational energy'), txt('Die Winkelgeschwindigkeit', 'The angular velocity')],
    why: txt('Kein äußeres Drehmoment, also L = J·ω konstant. J sinkt, ω steigt, und die Energie wächst.', 'No external torque, so L = J·ω is constant. J falls, ω rises, and the energy grows.'),
    photo: 'stuhl',
    extra: ['hantel', 'laeuferin'],
  },
  {
    q: txt('Zwei Vollkugeln, eine doppelt so schwer, rollen dieselbe Rampe hinab. Welche ist zuerst unten?', 'Two solid balls, one twice as heavy, roll down the same ramp. Which arrives first?'),
    right: txt('Beide gleichzeitig', 'Both at the same time'),
    wrong: [txt('Die schwere Kugel', 'The heavy ball'), txt('Die leichte Kugel', 'The light ball')],
    why: txt('a = g·sin α / (1 + J/(m·r²)) enthält weder Masse noch Radius; bei Vollkugeln ist J/(m·r²) immer 2/5.', 'a = g·sin α / (1 + J/(m·r²)) contains neither mass nor radius; for solid balls J/(m·r²) is always 2/5.'),
    photo: 'stahlkugel',
    extra: ['pingpong', 'stosskugel'],
  },
  {
    q: txt('Wo sollte man an einer Tür drücken, damit man sie mit wenig Kraft öffnet?', 'Where should you push a door to open it with little force?'),
    right: txt('Weit weg von den Angeln, senkrecht zur Tür', 'Far from the hinges, at right angles to the door'),
    wrong: [txt('Nahe an den Angeln, senkrecht zur Tür', 'Close to the hinges, at right angles'), txt('Weit außen, aber parallel zur Tür', 'Far out, but parallel to the door')],
    why: txt('M = r·F·sin β: großer Abstand r und β = 90° geben das größte Drehmoment; parallel (β = 0°) ist M = 0.', 'M = r·F·sin β: large r and β = 90° give the largest torque; parallel (β = 0°) gives M = 0.'),
    photo: 'tuer',
    extra: ['schluessel', 'schubkarre'],
  },
  {
    q: txt('Ein Ring und eine Vollscheibe mit gleicher Masse und gleichem Radius: Welche Verteilung gibt das größere J?', 'A ring and a solid disc with equal mass and radius: which has the larger J?'),
    right: txt('Der Ring, weil seine Masse außen sitzt', 'The ring, because its mass sits outside'),
    wrong: [txt('Die Scheibe, weil sie voll ist', 'The disc, because it is solid'), txt('Beide gleich, die Masse ist gleich', 'Both equal, the mass is equal')],
    why: txt('J = Σ m·r²: Jeder Massenteil zählt mit dem Quadrat seines Abstands. Ring m·r², Scheibe ½·m·r².', 'J = Σ m·r²: each bit of mass counts with its distance squared. Ring m·r², disc ½·m·r².'),
    photo: 'ring',
    extra: ['cd', 'rolle'],
  },
  {
    q: txt('Ein Ball fliegt geradlinig an einem Pfosten vorbei. Hat er bezüglich des Pfostens einen Drehimpuls?', 'A ball flies in a straight line past a post. Does it have angular momentum about the post?'),
    right: txt('Ja, L = m·v·b mit dem Abstand b der Bahn', 'Yes, L = m·v·b with the distance b of the path'),
    wrong: [txt('Nein, ohne Drehbewegung gibt es keinen', 'No, without rotation there is none'), txt('Nur im Augenblick der kleinsten Entfernung', 'Only at the moment of closest approach')],
    why: txt('L = m·r·v·sin θ, und r·sin θ ist bei einer Geraden immer der Abstand b. L bleibt also konstant.', 'L = m·r·v·sin θ, and r·sin θ is always the distance b for a straight line. So L stays constant.'),
    photo: 'fussball',
    extra: ['rugby', 'pingpong'],
  },
];

export const CONCEPTS_ADVANCED: readonly Concept[] = [
  {
    q: txt('Beim Heranziehen der Hanteln wächst die Rotationsenergie. Woher kommt sie (ruhendes Bezugssystem)?', 'Pulling the dumbbells in increases the rotational energy. Where does it come from (inertial frame)?'),
    right: txt('Die Arme ziehen nach innen, Kraft und Weg zeigen gleich: Arbeit', 'The arms pull inward; force and displacement agree: work'),
    wrong: [txt('Die Fliehkraft verrichtet die Arbeit', 'The centrifugal force does the work'), txt('Aus dem Drehimpuls, der in Energie übergeht', 'From angular momentum turning into energy')],
    why: txt('Die Zentripetalkraft F = m·ω²·r der Arme wirkt entlang der Bewegung nach innen; W = ∫F dr = E₂ − E₁.', 'The arms’ centripetal force F = m·ω²·r acts along the inward motion; W = ∫F dr = E₂ − E₁.'),
    photo: 'hantel',
    extra: ['stuhl', 'laeuferin'],
  },
  {
    q: txt('Eine Scheibe fällt auf eine gleiche drehende Scheibe und bleibt haften. Was gilt?', 'A disc drops onto an identical spinning disc and sticks. What holds?'),
    right: txt('L bleibt gleich, die Rotationsenergie halbiert sich', 'L is unchanged, the rotational energy halves'),
    wrong: [txt('L und die Energie bleiben gleich', 'L and energy are both unchanged'), txt('L halbiert sich, die Energie bleibt gleich', 'L halves, the energy is unchanged')],
    why: txt('J verdoppelt sich, L bleibt: ω halbiert sich und E = L²/(2J) halbiert sich. Der Rest wird Wärme.', 'J doubles, L stays: ω halves and E = L²/(2J) halves. The rest becomes heat.'),
    photo: 'plattenspieler',
    extra: ['cd', 'schwungrad'],
  },
  {
    q: txt('Warum fällt ein schnell drehendes Rad am Seil nicht einfach herunter?', 'Why does a fast spinning wheel on a rope not just fall?'),
    right: txt('Das Drehmoment der Gewichtskraft ändert die Richtung von L', 'The torque of gravity changes the direction of L'),
    wrong: [txt('Weil auf das Rad keine Kraft mehr wirkt', 'Because no force acts on the wheel'), txt('Weil die Drehung die Gewichtskraft aufhebt', 'Because spinning cancels gravity')],
    why: txt('Gewicht und Seilkraft wirken weiter. ΔL = M·Δt steht quer zu L, also dreht sich die Achse langsam: Präzession.', 'Weight and rope force still act. ΔL = M·Δt is perpendicular to L, so the axis turns slowly: precession.'),
    photo: 'felge',
    extra: ['gyroskop', 'kreisel'],
  },
  {
    q: txt('Ein Komet ist am Perihel viermal näher an der Sonne als am Aphel. Wie schnell ist er dort?', 'A comet is four times closer to the Sun at perihelion than at aphelion. How fast is it there?'),
    right: txt('Viermal so schnell wie am Aphel', 'Four times as fast as at aphelion'),
    wrong: [txt('Gleich schnell, weil L konstant ist', 'Equally fast, because L is constant'), txt('Sechzehnmal so schnell', 'Sixteen times as fast')],
    why: txt('Die Schwerkraft zeigt zur Sonne, übt kein Drehmoment aus: r_P·v_P = r_A·v_A.', 'Gravity points to the Sun and exerts no torque: r_P·v_P = r_A·v_A.'),
    photo: 'komet',
    extra: ['sonne', 'satellit'],
  },
  {
    q: txt('Ein Turmspringer zieht sich beim Salto zusammen. Wozu?', 'A high diver curls up during a somersault. Why?'),
    right: txt('J wird kleiner, dadurch dreht er sich schneller', 'J gets smaller, so he spins faster'),
    wrong: [txt('Damit der Drehimpuls größer wird', 'To make the angular momentum larger'), txt('Damit die Gewichtskraft weniger wirkt', 'So that gravity acts less')],
    why: txt('In der Luft wirkt kein Drehmoment um den Schwerpunkt: L bleibt, kleines J heißt großes ω.', 'In the air no torque acts about the centre of mass: L stays, small J means large ω.'),
    photo: 'springer',
    extra: ['laeuferin', 'stuhl'],
  },
  {
    q: txt('Ein Körper rutscht an der Rampe statt zu rollen. Wann passiert das?', 'A body slides on the ramp instead of rolling. When does that happen?'),
    right: txt('Wenn die Haftreibung das nötige Drehmoment nicht liefern kann', 'When static friction cannot supply the needed torque'),
    wrong: [txt('Wenn der Körper zu schwer ist', 'When the body is too heavy'), txt('Wenn der Radius zu klein ist', 'When the radius is too small')],
    why: txt('Rollen ohne Gleiten braucht μ ≥ tan α · k/(1 + k) mit k = J/(m·r²). Masse und Radius kürzen sich.', 'Rolling without slipping needs μ ≥ tan α · k/(1 + k) with k = J/(m·r²). Mass and radius cancel.'),
    photo: 'rolle',
    extra: ['dose', 'wagenrad'],
  },
];
