/** Begriffsaufgaben (Fehlvorstellungen und Zusammenhänge). */
import type { ImageKey } from './tiles';

export interface Txt {
  de: string;
  en: string;
}
export const txt = (de: string, en: string): Txt => ({ de, en });

export interface Concept {
  q: Txt;
  right: Txt;
  wrong: Txt[];
  why: Txt;
  photo: ImageKey;
  extra: [ImageKey, ImageKey];
}

export const CONCEPTS_BASIC: readonly Concept[] = [
  {
    q: txt('An der Steckdose steht „230 V“. Was bedeutet das?', 'A socket is rated “230 V”. What does it mean?'),
    right: txt('Der Effektivwert; die Spannung erreicht kurzzeitig etwa 325 V.', 'The rms value; the voltage briefly reaches about 325 V.'),
    wrong: [
      txt('Die Spannung ist nie höher als 230 V.', 'The voltage is never higher than 230 V.'),
      txt('Die Spannung ist immer genau 230 V.', 'The voltage is exactly 230 V all the time.'),
      txt('Der Mittelwert der Spannung ist 230 V.', 'The mean value of the voltage is 230 V.'),
    ],
    why: txt('Für Sinus gilt Û = √2 · U_eff ≈ 325 V. Der Mittelwert ist 0.', 'For a sine Û = √2 · U_rms ≈ 325 V. The mean value is 0.'),
    photo: 'steckdose',
    extra: ['oszi', 'zaehler'],
  },
  {
    q: txt('Was geschieht mit den Elektronen in der Leitung vom Kraftwerk zum Haus bei Wechselstrom?', 'What happens to the electrons in the line from the power plant to the house with alternating current?'),
    right: txt('Sie pendeln nur um eine Ruhelage hin und her.', 'They only swing back and forth about a rest position.'),
    wrong: [
      txt('Sie fließen vom Kraftwerk bis ins Haus.', 'They flow from the plant into the house.'),
      txt('Sie laufen mit Lichtgeschwindigkeit zum Haus.', 'They run to the house at the speed of light.'),
      txt('Sie werden im Haus verbraucht.', 'They are used up in the house.'),
    ],
    why: txt('Die Energie wird durch Felder sehr schnell übertragen, die Elektronen bewegen sich kaum.', 'The energy is transferred by fields very quickly, the electrons hardly move.'),
    photo: 'mast',
    extra: ['kraftwerk', 'zange'],
  },
  {
    q: txt('Ein Kondensator wird an eine Wechselspannung angeschlossen. Was gilt?', 'A capacitor is connected to an alternating voltage. What is true?'),
    right: txt('Es fließt ein Wechselstrom, weil er ständig umgeladen wird.', 'An alternating current flows because it is recharged all the time.'),
    wrong: [
      txt('Er sperrt den Wechselstrom vollständig.', 'It blocks the alternating current completely.'),
      txt('Der Strom fließt nur in eine Richtung.', 'The current flows in one direction only.'),
      txt('Es fließt nur beim Einschalten Strom.', 'Current flows only when switching on.'),
    ],
    why: txt('Gesperrt wird nur Gleichstrom (nach dem Aufladen). Bei Wechselstrom gilt X_C = 1/(2πfC).', 'Only direct current is blocked (after charging). For AC, X_C = 1/(2πfC).'),
    photo: 'kondensator',
    extra: ['weiche', 'anlaufkondensator'],
  },
  {
    q: txt('Die Wechselspannung hat den Mittelwert 0. Wird an einem Heizdraht trotzdem Leistung umgesetzt?', 'The alternating voltage has mean value 0. Is power still converted in a heating wire?'),
    right: txt('Ja, die Leistung u²/R ist nie negativ, ihr Mittel ist U_{eff}²/R.', 'Yes, the power u²/R is never negative; its mean is U_{rms}²/R.'),
    wrong: [
      txt('Nein, Plus und Minus heben sich auf.', 'No, plus and minus cancel.'),
      txt('Ja, aber nur während der positiven Halbwelle.', 'Yes, but only during the positive half wave.'),
      txt('Nur wenn die Frequenz sehr hoch ist.', 'Only if the frequency is very high.'),
    ],
    why: txt('Beide Halbwellen heizen gleich, weil das Quadrat positiv ist.', 'Both half waves heat equally because the square is positive.'),
    photo: 'heizluefter',
    extra: ['toaster', 'wasserkocher'],
  },
  {
    q: txt('Warum dreht sich in vielen Generatoren der Magnet in einer Spule (oder die Spule im Feld)?', 'Why does a magnet turn inside a coil (or a coil in a field) in many generators?'),
    right: txt('Der magnetische Fluss durch die Windungen ändert sich ständig.', 'The magnetic flux through the turns changes all the time.'),
    wrong: [
      txt('Die Drehung reibt Elektronen aus dem Draht.', 'The rotation rubs electrons out of the wire.'),
      txt('Der Magnet verliert Ladung an die Spule.', 'The magnet passes charge to the coil.'),
      txt('Ein ruhender Magnet erzeugt sonst zu viel Spannung.', 'A resting magnet would otherwise produce too much voltage.'),
    ],
    why: txt('Ohne Flussänderung gibt es keine Induktionsspannung.', 'Without a change of flux no voltage is induced.'),
    photo: 'dynamo',
    extra: ['generator', 'turbine'],
  },
  {
    q: txt('Warum funktioniert ein Transformator nicht mit Gleichspannung?', 'Why does a transformer not work with DC voltage?'),
    right: txt('Nur ein sich ändernder Fluss im Kern induziert eine Spannung.', 'Only a changing flux in the core induces a voltage.'),
    wrong: [
      txt('Gleichstrom kann nicht durch Spulen fließen.', 'Direct current cannot flow through coils.'),
      txt('Der Kern leitet nur Wechselstrom.', 'The core conducts only alternating current.'),
      txt('Gleichstrom ist zu schwach.', 'Direct current is too weak.'),
    ],
    why: txt('Bei Gleichspannung bleibt der Fluss gleich, in der zweiten Spule entsteht nichts.', 'With DC the flux stays constant; nothing is induced in the second coil.'),
    photo: 'trafo',
    extra: ['ladegeraet', 'umspannwerk'],
  },
];

export const CONCEPTS_ADVANCED: readonly Concept[] = [
  {
    q: txt('An einer idealen Spule: Wie liegen Strom und Spannung zueinander?', 'At an ideal coil: how are current and voltage related?'),
    right: txt('Der Strom eilt der Spannung um eine Viertelperiode nach.', 'The current lags the voltage by a quarter period.'),
    wrong: [
      txt('Der Strom eilt der Spannung um eine Viertelperiode voraus.', 'The current leads the voltage by a quarter period.'),
      txt('Beide sind in Phase.', 'Both are in phase.'),
      txt('Strom und Spannung sind gegenphasig.', 'Current and voltage are in antiphase.'),
    ],
    why: txt('Die Selbstinduktion bremst jede Stromänderung: u = L · di/dt.', 'Self-induction opposes every change of current: u = L · di/dt.'),
    photo: 'spule',
    extra: ['motor', 'induktionsherd'],
  },
  {
    q: txt('Im Reihenschwingkreis sind U_L und U_C bei Resonanz viel größer als U. Warum ist das kein Widerspruch?', 'In a series resonant circuit U_L and U_C can be far larger than U at resonance. Why is this no contradiction?'),
    right: txt('Sie sind gegenphasig und heben sich in der Summe auf.', 'They are in antiphase and cancel in the sum.'),
    wrong: [
      txt('Die Messgeräte zeigen bei Resonanz falsch an.', 'The meters are wrong at resonance.'),
      txt('Am Widerstand liegt dann eine negative Spannung.', 'The resistor then has a negative voltage.'),
      txt('Die Energie entsteht in der Spule neu.', 'Energy is created in the coil.'),
    ],
    why: txt('Spannungen addieren sich als Zeiger; u_L + u_C = 0 bei Resonanz.', 'Voltages add as phasors; u_L + u_C = 0 at resonance.'),
    photo: 'radio',
    extra: ['weiche', 'spule'],
  },
  {
    q: txt('Ein Betrieb hat viele Motoren (cos φ klein). Warum lohnt sich ein parallel geschalteter Kondensator?', 'A factory has many motors (small cos φ). Why is a parallel capacitor worthwhile?'),
    right: txt('Der Strom in der Zuleitung sinkt, weil Blindstrom ausgeglichen wird.', 'The current in the supply line drops because reactive current is compensated.'),
    wrong: [
      txt('Die Motoren leisten dann mehr mechanische Arbeit.', 'The motors then do more mechanical work.'),
      txt('Die Wirkleistung sinkt stark.', 'The real power drops strongly.'),
      txt('Die Netzfrequenz wird erhöht.', 'The grid frequency is increased.'),
    ],
    why: txt('P bleibt gleich, S und I werden kleiner, die Leitungsverluste sinken.', 'P stays the same, S and I shrink, line losses fall.'),
    photo: 'motor',
    extra: ['anlaufkondensator', 'zaehler'],
  },
  {
    q: txt('Was passiert mit dem Blindwiderstand einer Spule, wenn die Frequenz verdoppelt wird?', 'What happens to the reactance of a coil if the frequency is doubled?'),
    right: txt('Er verdoppelt sich.', 'It doubles.'),
    wrong: [txt('Er halbiert sich.', 'It halves.'), txt('Er bleibt gleich.', 'It stays the same.'), txt('Er wird viermal so groß.', 'It becomes four times as large.')],
    why: txt('X_L = 2πfL ist proportional zu f. Beim Kondensator ist es umgekehrt.', 'X_L = 2πfL is proportional to f. For a capacitor it is the other way round.'),
    photo: 'weiche',
    extra: ['lautsprecher', 'spule'],
  },
  {
    q: txt('Wozu überträgt man elektrische Energie mit sehr hoher Spannung?', 'Why is electrical energy transmitted at very high voltage?'),
    right: txt('Bei gleicher Leistung ist der Strom kleiner, die Verluste I²R sinken stark.', 'For the same power the current is smaller and the losses I²R fall sharply.'),
    wrong: [
      txt('Die Elektronen erreichen so schneller das Ziel.', 'So the electrons reach the target faster.'),
      txt('Dann ist der Leitungswiderstand null.', 'Then the line resistance is zero.'),
      txt('Hohe Spannung ist für Menschen ungefährlicher.', 'High voltage is safer for people.'),
    ],
    why: txt('Zehnfache Spannung gibt ein Zehntel des Stroms und ein Hundertstel der Verluste.', 'Ten times the voltage gives a tenth of the current and a hundredth of the losses.'),
    photo: 'mast',
    extra: ['umspannwerk', 'kraftwerk'],
  },
  {
    q: txt('Im Mittel ist die Leistung an einem idealen Kondensator null. Was passiert mit der Energie?', 'The mean power at an ideal capacitor is zero. What happens to the energy?'),
    right: txt('Sie wird in einer Viertelperiode gespeichert und in der nächsten zurückgegeben.', 'It is stored in one quarter period and returned in the next.'),
    wrong: [
      txt('Sie wird im Kondensator in Wärme umgewandelt.', 'It is turned into heat in the capacitor.'),
      txt('Sie verschwindet.', 'It disappears.'),
      txt('Es fließt nie Energie in den Kondensator.', 'No energy ever flows into the capacitor.'),
    ],
    why: txt('p(t) wechselt das Vorzeichen; das ist die Blindleistung.', 'p(t) changes sign; this is reactive power.'),
    photo: 'kondensator',
    extra: ['anlaufkondensator', 'oszi'],
  },
];
