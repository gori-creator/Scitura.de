/** Begriffsaufgaben: je eine richtige und drei falsche Antworten mit Begründung. */
import type { ImageKey } from './tiles';

export interface Txt {
  de: string;
  en: string;
}

export interface Concept {
  q: Txt;
  right: Txt;
  wrong: [Txt, Txt, Txt];
  why: Txt;
  photo: ImageKey;
  extra: [ImageKey, ImageKey];
}

const txt = (de: string, en: string): Txt => ({ de, en });

export const CONCEPTS_BASIC: readonly Concept[] = [
  {
    q: txt('Im ungedämpften Schwingkreis ist der Kondensator gerade vollständig entladen. Wie groß ist der Strom?', 'In an undamped LC circuit the capacitor is just completely discharged. How large is the current?'),
    right: txt('so groß wie nie sonst', 'as large as it ever gets'),
    wrong: [txt('null', 'zero'), txt('halb so groß wie der Höchstwert', 'half of the maximum'), txt('das hängt nur vom Widerstand ab', 'it depends only on the resistance')],
    why: txt('Die ganze Energie steckt jetzt im Magnetfeld der Spule, also ist der Strom am größten.', 'All the energy is now in the magnetic field of the coil, so the current is at its maximum.'),
    photo: 'kondensator',
    extra: ['kupferspule', 'oszi'],
  },
  {
    q: txt('Ein Schalter zu einer Spule wird geschlossen. Wie verhält sich die Stromstärke im Spulenzweig?', 'A switch to a coil is closed. How does the current in the coil branch behave?'),
    right: txt('sie wächst allmählich bis zu ihrem Endwert', 'it grows gradually to its final value'),
    wrong: [txt('sie ist sofort so groß wie am Ende', 'it has its final value at once'), txt('sie ist anfangs am größten und sinkt dann', 'it is largest at first and then falls'), txt('sie bleibt null', 'it stays zero')],
    why: txt('Beim Anwachsen des Magnetfelds wird in der Spule eine Gegenspannung induziert (Selbstinduktion).', 'While the magnetic field builds up, a counter-voltage is induced in the coil (self-induction).'),
    photo: 'schalter',
    extra: ['spule', 'gluehlampe'],
  },
  {
    q: txt('Beim Ausschalten einer Spule, der eine Lampe parallel liegt: Was geschieht?', 'A coil with a lamp in parallel is switched off. What happens?'),
    right: txt('der Spulenstrom fließt kurz weiter, jetzt durch die Lampe', 'the coil current keeps flowing briefly, now through the lamp'),
    wrong: [txt('der Strom ist sofort überall null', 'the current is zero everywhere at once'), txt('der Strom wird kurz größer als vorher', 'the current briefly gets larger than before'), txt('nur die Batterie liefert noch Strom', 'only the battery still supplies current')],
    why: txt('Die Energie des Magnetfelds treibt den Strom im geschlossenen Kreis aus Spule und Lampe weiter.', 'The energy of the magnetic field keeps the current going in the closed loop of coil and lamp.'),
    photo: 'gluehlampe',
    extra: ['schalter', 'spule'],
  },
  {
    q: txt('Wohin verschwindet die Schwingungsenergie in einem echten Schwingkreis?', 'Where does the oscillation energy of a real LC circuit go?'),
    right: txt('sie wird im Widerstand zu Wärme (ein kleiner Teil wird abgestrahlt)', 'it becomes heat in the resistance (a small part is radiated)'),
    wrong: [txt('sie wird im Kondensator vernichtet', 'it is destroyed in the capacitor'), txt('sie fließt in die Batterie zurück', 'it flows back into a battery'), txt('sie bleibt vollständig erhalten', 'it is completely conserved')],
    why: txt('Energie geht nicht verloren, aber die elektrische und magnetische Energie wird nach und nach zu innerer Energie.', 'Energy is not lost, but the electric and magnetic energy gradually turns into internal energy.'),
    photo: 'widerstand',
    extra: ['oszi', 'kupferspule'],
  },
];

export const CONCEPTS_ADVANCED: readonly Concept[] = [
  {
    q: txt('Welche Größe des Federpendels entspricht der Induktivität L?', 'Which quantity of a spring pendulum corresponds to the inductance L?'),
    right: txt('die Masse', 'the mass'),
    wrong: [txt('die Federhärte', 'the spring constant'), txt('die Auslenkung', 'the displacement'), txt('die Geschwindigkeit', 'the velocity')],
    why: txt('Die Spule wehrt sich gegen Änderungen des Stroms, wie die Masse gegen Änderungen der Geschwindigkeit.', 'The coil resists changes of the current, as the mass resists changes of velocity.'),
    photo: 'kupferspule',
    extra: ['drehpendel', 'stativ'],
  },
  {
    q: txt('Der Widerstand liegt schon weit über dem Grenzfall und wird noch größer. Was passiert mit dem Entladen?', 'The resistance is already far above the critical value and is increased further. What happens to the discharge?'),
    right: txt('es dauert länger', 'it takes longer'),
    wrong: [txt('es geht schneller', 'it gets faster'), txt('es beginnt wieder zu schwingen', 'it starts to oscillate again'), txt('die Dauer bleibt gleich', 'the duration stays the same')],
    why: txt('Im Kriechfall bremst der große Widerstand den Abfluss der Ladung. Schneller als im Grenzfall geht es ohne Überschwingen nicht.', 'In the overdamped case the large resistance holds back the charge. Without overshoot nothing is faster than critical damping.'),
    photo: 'tuerschliesser',
    extra: ['stossdaempfer', 'widerstand'],
  },
  {
    q: txt('Wozu dient die Rückkopplung mit einem Verstärker?', 'What is feedback with an amplifier used for?'),
    right: txt('sie liefert im richtigen Takt die Energie nach, die verloren geht', 'it supplies the lost energy in step with the oscillation'),
    wrong: [txt('sie beseitigt den Widerstand der Spule', 'it removes the resistance of the coil'), txt('sie erzeugt Energie ohne Quelle', 'it creates energy without a source'), txt('sie macht die Kapazität größer', 'it increases the capacitance')],
    why: txt('Die Energie kommt aus der Stromversorgung des Verstärkers; die Schwingung steuert nur, wann sie zugeführt wird.', 'The energy comes from the power supply of the amplifier; the oscillation only controls when it is added.'),
    photo: 'transistor',
    extra: ['quarz', 'schaukel'],
  },
  {
    q: txt('Ein Radio trennt benachbarte Sender schlecht. Was hilft?', 'A radio separates neighbouring stations poorly. What helps?'),
    right: txt('ein kleinerer Verlustwiderstand im Schwingkreis', 'a smaller loss resistance in the circuit'),
    wrong: [txt('ein größerer Verlustwiderstand', 'a larger loss resistance'), txt('eine größere Lautstärke', 'more volume'), txt('eine längere Zuleitung zur Batterie', 'a longer battery lead')],
    why: txt('Kleiner Widerstand bedeutet schmale Resonanzkurve und damit hohe Güte.', 'A small resistance means a narrow resonance curve and therefore a high quality factor.'),
    photo: 'kofferradio',
    extra: ['ferritantenne', 'drehkondensator'],
  },
];
