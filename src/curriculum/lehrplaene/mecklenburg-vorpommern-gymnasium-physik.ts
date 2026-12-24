import { L } from '../helpers';
import type { StateCurriculum } from './types';

/** Startseite des Bildungsservers Mecklenburg-Vorpommern; die Rahmenpläne selbst nennen keinen Link zu ihrer Datei. */
const SOURCE = 'https://www.bildung-mv.de/';

// Hinweise je Jahrgangsstufe: Annahmen der Aufbereitung sichtbar machen (siehe docs/lehrplaene/mecklenburg-vorpommern-gymnasium-physik.md, Teil E).
const KLASSE_6 = L(
  'Klasse 6 der schulartunabhängigen Orientierungsstufe (Rahmenplan Physik, Erprobungsfassung 2022); Physik beginnt in Klasse 6. Der Rahmenplan nennt Themen ohne Nummern, die Nummern sind von uns vergeben.',
  'Grade 6 of the orientation stage, which is common to all school types (physics framework curriculum, trial version 2022); physics starts in grade 6. The curriculum lists topics without numbers; the numbers are our own.',
);

const KLASSE_7 = L(
  'Rahmenplan Sekundarbereich I Gymnasium/Gesamtschule (Erprobungsfassung 2022). Der Rahmenplan nennt Themen ohne Nummern, die Nummern sind von uns vergeben.',
  'Framework curriculum for lower secondary Gymnasium/comprehensive school (trial version 2022). The curriculum lists topics without numbers; the numbers are our own.',
);

const KLASSE_8 = L(
  'Rahmenplan Sekundarbereich I Gymnasium/Gesamtschule (Erprobungsfassung 2022). Der Rahmenplan nennt Themen ohne Nummern, die Nummern sind von uns vergeben.',
  'Framework curriculum for lower secondary Gymnasium/comprehensive school (trial version 2022). The curriculum lists topics without numbers; the numbers are our own.',
);

const KLASSE_9 = L(
  'Rahmenplan Sekundarbereich I Gymnasium/Gesamtschule (Erprobungsfassung 2022). Der Rahmenplan nennt Themen ohne Nummern, die Nummern sind von uns vergeben.',
  'Framework curriculum for lower secondary Gymnasium/comprehensive school (trial version 2022). The curriculum lists topics without numbers; the numbers are our own.',
);

const KLASSE_10 = L(
  'Klasse 10 ist die Einführungsphase der gymnasialen Oberstufe; ihre Inhalte stehen im Rahmenplan Sekundarbereich I (Erprobungsfassung 2022) und sind hier normal bei 10 eingetragen. Der Rahmenplan nennt Themen ohne Nummern, die Nummern sind von uns vergeben.',
  'Grade 10 is the introductory phase of upper secondary school; its content is part of the lower secondary framework curriculum (trial version 2022) and is entered here as grade 10. The curriculum lists topics without numbers; the numbers are our own.',
);

const QUALIFIKATIONSPHASE = L(
  'Qualifikationsphase der gymnasialen Oberstufe (Rahmenplan Erprobungsfassung 2022), wie eine Doppeljahrgangsstufe bei 11 und 12 eingetragen. Grundkurs und Leistungskurs; Inhalte nur für den Leistungskurs sind in den Kurzbeschreibungen genannt. Themenbereiche und Themen ohne Nummern im Rahmenplan, die Nummern sind von uns vergeben.',
  'Qualification phase of upper secondary school (framework curriculum, trial version 2022), entered for grades 11 and 12 like a double grade. Basic and advanced course; content for the advanced course only is named in the summaries. Subject areas and topics have no numbers in the curriculum; the numbers are our own.',
);

/**
 * Physik am Gymnasium in Mecklenburg-Vorpommern nach drei Rahmenplänen des
 * Ministeriums für Bildung und Kindertagesförderung (Institut für
 * Qualitätsentwicklung M-V), alle Erprobungsfassung 2022, Stand Juli 2022:
 * - „Rahmenplan Orientierungsstufe, Klasse 6 – Physik“ (Klasse 6),
 * - „Rahmenplan für den Sekundarbereich I – Gymnasium / Gesamtschule – Physik“
 *   (Klassen 7–10),
 * - „Rahmenplan für die Qualifikationsphase der gymnasialen Oberstufe – Physik“
 *   (Jahrgangsstufen 11 und 12).
 *
 * Aufbereitung und Protokoll: docs/lehrplaene/mecklenburg-vorpommern-gymnasium-physik.{json,md}.
 * G8. Physik beginnt in Klasse 6. Die Rahmenpläne nennen Themen ohne Nummern;
 * die Nummern sind von uns vergeben. Die Qualifikationsphase steht wie eine
 * Doppeljahrgangsstufe bei 11 und 12. Klasse 10 ist Einführungsphase der
 * Oberstufe, ihr Inhalt steht im Rahmenplan für die Klassen 7–10.
 *
 * Überschriften der Themen entsprechen den Rahmenplänen; die
 * Kurzbeschreibungen sind eigene Zusammenfassungen. Verbindlich ist der
 * Originaltext.
 */
export const mecklenburgVorpommernGymnasiumPhysik: StateCurriculum = {
  id: 'mecklenburg-vorpommern-gymnasium-physik',
  subject: 'physik',
  slug: L('mecklenburg-vorpommern-gymnasium', 'mecklenburg-western-pomerania-gymnasium'),
  state: L('Mecklenburg-Vorpommern', 'Mecklenburg-Western Pomerania'),
  schoolType: L('Gymnasium', 'Gymnasium'),
  sourceName: 'Rahmenplan',
  grades: [
    {
      grade: 6,
      sourceUrl: SOURCE,
      note: KLASSE_6,
      units: [
        {
          code: '1',
          title: L('Materie – Körper und Teilchen', 'Matter – bodies and particles'),
          summary: L(
            'Körper bestehen aus Stoffen und Teilchen; die Aggregatzustände mit dem Teilchenmodell erklären. Volumen und Masse als Größen messen.',
            'Bodies are made of substances and particles; explaining the states of matter with the particle model. Measuring volume and mass as quantities.',
          ),
          simulations: ['teilchenmodell'],
        },
        {
          code: '2',
          title: L('Bewegungen – Geradlinige, gleichförmige Bewegung', 'Motion – uniform linear motion'),
          summary: L(
            'Bewegungen nach Bahnform und Bewegungsart einteilen; Weg und Zeit bei einer gleichförmigen Bewegung messen.',
            'Classifying motion by path and type; measuring distance and time for uniform motion.',
          ),
        },
        {
          code: '3',
          title: L('Wechselwirkung – Licht', 'Interaction – light'),
          summary: L(
            'Lichtquellen, geradlinige Ausbreitung und Spektrum des Lichts; Kern- und Teilschatten, Mond- und Sonnenfinsternis, Reflexionsgesetz und Lochkamera.',
            'Light sources, straight-line propagation and the spectrum of light; umbra and penumbra, lunar and solar eclipses, law of reflection and pinhole camera.',
          ),
          simulations: ['licht-schatten', 'reflexion', 'farben'],
        },
        {
          code: '4',
          title: L('System – Stromkreise und Schaltungen', 'System – circuits'),
          summary: L(
            'Einfacher Stromkreis mit Schaltzeichen und Schaltplan, Leiter und Isolatoren; Wärme-, Licht-, chemische und magnetische Wirkung des Stroms und seine Gefahren.',
            'Simple circuit with symbols and circuit diagram, conductors and insulators; heating, lighting, chemical and magnetic effects of current and its dangers.',
          ),
          simulations: ['einfacher-stromkreis', 'stromwirkungen'],
        },
        {
          code: '5',
          title: L('Energie – Temperatur und Temperaturveränderungen', 'Energy – temperature and temperature changes'),
          summary: L(
            'Temperatur messen, Celsiusskala und Flüssigkeitsthermometer; Temperaturverläufe beim Erwärmen und Abkühlen sowie Temperaturveränderungen auf der Erde.',
            'Measuring temperature, the Celsius scale and liquid thermometers; temperature curves during heating and cooling and temperature changes on Earth.',
          ),
        },
      ],
    },
    {
      grade: 7,
      sourceUrl: SOURCE,
      note: KLASSE_7,
      units: [
        {
          code: '1',
          title: L('Materie – Dichte', 'Matter – density'),
          summary: L(
            'Dichte als Größe bestimmen und damit Sinken, Schweben und Schwimmen von Körpern erklären.',
            'Determining density as a quantity and using it to explain sinking, hovering and floating.',
          ),
          simulations: ['dichte-auftrieb'],
        },
        {
          code: '2',
          title: L('Wechselwirkung – Kräfte', 'Interaction – forces'),
          summary: L(
            'Kraftarten, Wechselwirkungsprinzip und Zusammensetzen von Kräften, Gewichtskraft, Hookesches Gesetz und Reibung; Auflage-, Schwere- und Luftdruck.',
            'Types of force, the interaction principle and combining forces, weight, Hooke’s law and friction; contact, hydrostatic and air pressure.',
          ),
          simulations: ['hookesches-gesetz', 'newtonsche-gesetze', 'druck'],
        },
        {
          code: '3',
          title: L('Kontext – Physik auf der Baustelle', 'Context – physics on the building site'),
          summary: L(
            'Dichte von Baustoffen, Hebel an Kränen und geneigte Ebenen an einer Baustelle untersuchen.',
            'Investigating the density of building materials, levers on cranes and inclined planes on a building site.',
          ),
          simulations: ['dichte-auftrieb', 'hebelgesetz'],
        },
        {
          code: '4',
          title: L('Energie – Arbeit, Leistung, Wirkungsgrad', 'Energy – work, power, efficiency'),
          summary: L(
            'Mechanische Arbeit und Leistung, Energieformen und Energieerhaltung, Wirkungsgrad und Energieumwandlung im Kraftwerk.',
            'Mechanical work and power, forms of energy and conservation of energy, efficiency and energy conversion in a power station.',
          ),
          simulations: ['energieerhaltung', 'leistung', 'energieversorgung'],
        },
        {
          code: '5',
          title: L('Wechselwirkung – Kraftumformende Einrichtungen', 'Interaction – force-converting devices'),
          summary: L(
            'Goldene Regel der Mechanik an geneigter Ebene, ein- und zweiseitigem Hebel, Rollen und Flaschenzug (eigenes Thema oder integrativ).',
            'The golden rule of mechanics for inclined planes, one- and two-sided levers, pulleys and block and tackle (separate topic or integrated).',
          ),
          simulations: ['hebelgesetz'],
        },
      ],
    },
    {
      grade: 8,
      sourceUrl: SOURCE,
      note: KLASSE_8,
      units: [
        {
          code: '1',
          title: L('Wechselwirkung – Licht', 'Interaction – light'),
          summary: L(
            'Spektrum, Farbwahrnehmung und Farbmischung, Brechung und Dispersion, Linsen und Auge; Lichterzeugung mit LED, Solarzelle und Laser.',
            'Spectrum, colour perception and colour mixing, refraction and dispersion, lenses and the eye; producing light with LEDs, solar cells and lasers.',
          ),
          simulations: ['farben', 'brechung', 'linsen'],
        },
        {
          code: '2',
          title: L('Materie – Elektrische Ladung', 'Matter – electric charge'),
          summary: L(
            'Elektrische Ladung und Kraft zwischen Ladungen, Aufbau des Atoms, Wirkungen und Gefahren des elektrischen Stroms.',
            'Electric charge and the force between charges, structure of the atom, effects and dangers of electric current.',
          ),
          simulations: ['ladungen-coulomb', 'stromwirkungen'],
        },
        {
          code: '3',
          title: L('Kontext – Warum fließt Strom durch Kabel?', 'Context – why does current flow through cables?'),
          summary: L(
            'Am Beispiel von Kabeln klären, was beim Stromfluss in Leitern passiert.',
            'Using cables as an example to clarify what happens when current flows in conductors.',
          ),
        },
        {
          code: '4',
          title: L('System – Stromkreise', 'System – electric circuits'),
          summary: L(
            'Stromstärke und Spannung messen, Reihen- und Parallelschaltung, Ohmsches Gesetz, Widerstand und Kennlinien, elektrische Leistung und Energie.',
            'Measuring current and voltage, series and parallel circuits, Ohm’s law, resistance and characteristic curves, electric power and energy.',
          ),
          simulations: ['einfacher-stromkreis', 'reihe-parallel', 'ohmsches-gesetz'],
        },
        {
          code: '5',
          title: L('Energie – Temperatur und Wärme', 'Energy – temperature and heat'),
          summary: L(
            'Absolute Temperatur, Ausdehnung fester Körper, Flüssigkeiten und Gase, Anomalie des Wassers; Grundgleichung der Wärmelehre, Wärmeübertragung, Aggregatzustandsänderungen, Wärmepumpe und Verbrennungsmotor.',
            'Absolute temperature, expansion of solids, liquids and gases, the anomaly of water; the basic equation of heat, heat transfer, changes of state, heat pump and combustion engine.',
          ),
          simulations: ['waermeausdehnung', 'waermetransport', 'teilchenmodell', 'gasgesetze', 'waermekraftmaschine', 'treibhauseffekt'],
        },
      ],
    },
    {
      grade: 9,
      sourceUrl: SOURCE,
      note: KLASSE_9,
      units: [
        {
          code: '1',
          title: L('Wechselwirkung – Magnetismus', 'Interaction – magnetism'),
          summary: L(
            'Dauermagnete, Modell der Elementarmagnete und Feldlinien; Magnetfeld stromdurchflossener Leiter und Spulen, Lorentzkraft qualitativ.',
            'Permanent magnets, the model of elementary magnets and field lines; magnetic field of current-carrying wires and coils, Lorentz force qualitatively.',
          ),
          simulations: ['magnete', 'magnetfeld-spule'],
        },
        {
          code: '2',
          title: L('Energie – Gleichstrommotor und Induktion', 'Energy – DC motor and induction'),
          summary: L(
            'Aufbau und Funktion des Gleichstrommotors, elektromagnetische Induktion, Generator und Transformator.',
            'Structure and function of the DC motor, electromagnetic induction, generator and transformer.',
          ),
          simulations: ['induktion', 'energieversorgung'],
        },
        {
          code: '3',
          title: L('Bewegungen – Geradlinige, gleichförmige Bewegung', 'Motion – uniform linear motion'),
          summary: L(
            'Gleichförmige Bewegung mit Weg-Zeit- und Geschwindigkeit-Zeit-Diagrammen beschreiben und auswerten.',
            'Describing and analysing uniform motion with distance–time and velocity–time graphs.',
          ),
          simulations: ['bewegungsdiagramme'],
        },
        {
          code: '4',
          title: L('Kontext – Mit dem E-Bike unterwegs', 'Context – out and about on an e-bike'),
          summary: L(
            'Bewegung, Energie und Leistung am Beispiel eines E-Bikes verknüpfen.',
            'Linking motion, energy and power using the example of an e-bike.',
          ),
          simulations: ['leistung'],
        },
      ],
    },
    {
      grade: 10,
      sourceUrl: SOURCE,
      note: KLASSE_10,
      units: [
        {
          code: '1',
          title: L('Bewegungen – Gleichmäßig beschleunigte Bewegung', 'Motion – uniformly accelerated motion'),
          summary: L(
            'Gleichmäßig beschleunigte Bewegung mit Gleichungen und Diagrammen; freier Fall, senkrechter und waagerechter Wurf, der schräge Wurf als Vorschlag zur Vertiefung.',
            'Uniformly accelerated motion with equations and graphs; free fall, vertical and horizontal projection, oblique projection as a suggested extension.',
          ),
          simulations: ['bewegungsdiagramme', 'freier-fall', 'schiefer-wurf'],
        },
        {
          code: '2',
          title: L('Wechselwirkung – Dynamik', 'Interaction – dynamics'),
          summary: L(
            'Newtonsche Gesetze, Addition und Zerlegung von Kräften, Reibung und geneigte Ebene.',
            'Newton’s laws, adding and resolving forces, friction and the inclined plane.',
          ),
          simulations: ['newtonsche-gesetze', 'kraefteaddition', 'schiefe-ebene', 'kleine-schritte'],
        },
        {
          code: '3',
          title: L('Wechselwirkung – Gravitationsfeld und Kreisbewegung', 'Interaction – gravitational field and circular motion'),
          summary: L(
            'Gravitationsgesetz und Gravitationsfeld, gleichförmige Kreisbewegung mit Radialbeschleunigung; Satellitenbahnen und kosmische Geschwindigkeiten.',
            'Law of gravitation and gravitational field, uniform circular motion with centripetal acceleration; satellite orbits and cosmic velocities.',
          ),
          simulations: ['kreisbewegung', 'planetenbahnen'],
        },
        {
          code: '4',
          title: L('Materie – Kernphysik', 'Matter – nuclear physics'),
          summary: L(
            'Atomkern und Isotope, Strahlungsarten, radioaktiver Zerfall mit Zerfallsgesetz und Halbwertszeit, Kernspaltung und Kernfusion, Strahlenschutz.',
            'Nucleus and isotopes, types of radiation, radioactive decay with the decay law and half-life, nuclear fission and fusion, radiation protection.',
          ),
          simulations: ['radioaktiver-zerfall', 'kernspaltung', 'strahlenschutz'],
        },
      ],
    },
    {
      grade: 11,
      sourceUrl: SOURCE,
      note: QUALIFIKATIONSPHASE,
      units: [
        {
          code: '1',
          title: L('System – Erhaltungssätze', 'System – conservation laws'),
          summary: L(
            'Energieformen und Energieerhaltung, Impuls und Impulserhaltung, elastische und unelastische Stöße.',
            'Forms of energy and conservation of energy, momentum and conservation of momentum, elastic and inelastic collisions.',
          ),
          simulations: ['energieerhaltung', 'stoesse'],
        },
        {
          code: '2',
          title: L('Elektrische und magnetische Felder', 'Electric and magnetic fields'),
          summary: L(
            'Elektrische Felder und Kondensator, magnetische Felder und Induktion, Bewegung geladener Teilchen in Feldern.',
            'Electric fields and capacitors, magnetic fields and induction, motion of charged particles in fields.',
          ),
          parts: [
            {
              code: '2.1',
              title: L('Elektrische Felder', 'Electric fields'),
              summary: L(
                'Ladung, Coulombsches Gesetz, elektrische Feldstärke und Feldlinienbilder.',
                'Charge, Coulomb’s law, electric field strength and field line patterns.',
              ),
              simulations: ['ladungen-coulomb', 'feldlinien'],
            },
            {
              code: '2.2',
              title: L('Kondensator', 'Capacitor'),
              summary: L(
                'Kapazität, im Kondensator gespeicherte Energie, Auf- und Entladen.',
                'Capacitance, energy stored in a capacitor, charging and discharging.',
              ),
              simulations: ['kondensator'],
            },
            {
              code: '2.3',
              title: L('Magnetische Felder und Induktion', 'Magnetic fields and induction'),
              summary: L(
                'Lorentzkraft, magnetische Flussdichte, Feld einer Spule, Induktionsgesetz und Lenzsche Regel; im Leistungskurs zusätzlich Selbstinduktion.',
                'Lorentz force, magnetic flux density, field of a coil, law of induction and Lenz’s law; self-induction in the advanced course.',
              ),
              simulations: ['lorentzkraft', 'magnetfeld-spule', 'induktion', 'wechselstrom'],
            },
            {
              code: '2.4',
              title: L('Bewegung geladener Teilchen in Feldern', 'Motion of charged particles in fields'),
              summary: L(
                'Geladene Teilchen in Längs- und Querfeldern, spezifische Ladung des Elektrons; im Leistungskurs zusätzlich Hall-Effekt, Millikan-Versuch, Massenspektrograph und Zyklotron.',
                'Charged particles in longitudinal and transverse fields, specific charge of the electron; Hall effect, Millikan experiment, mass spectrograph and cyclotron in the advanced course.',
              ),
              simulations: ['teilchen-felder', 'lorentzkraft'],
            },
          ],
        },
        {
          code: '3',
          title: L('Schwingungen und Wellen', 'Oscillations and waves'),
          summary: L(
            'Mechanische und elektromagnetische Schwingungen und Wellen sowie Phänomene bei ihrer Ausbreitung.',
            'Mechanical and electromagnetic oscillations and waves and phenomena of their propagation.',
          ),
          parts: [
            {
              code: '3.1',
              title: L('Mechanische und elektromagnetische Schwingungen', 'Mechanical and electromagnetic oscillations'),
              summary: L(
                'Federschwinger und elektromagnetischer Schwingkreis, Dämpfung und Resonanz bei erzwungenen Schwingungen; im Leistungskurs zusätzlich Fadenpendel und Thomsonsche Gleichung.',
                'Spring oscillator and electromagnetic resonant circuit, damping and resonance in forced oscillations; simple pendulum and Thomson’s equation in the advanced course.',
              ),
              simulations: ['federpendel', 'fadenpendel', 'schwingkreis', 'resonanz', 'doppelpendel'],
            },
            {
              code: '3.2',
              title: L('Mechanische und elektromagnetische Wellen', 'Mechanical and electromagnetic waves'),
              summary: L(
                'Kenngrößen von Wellen und c = λ·f, Längs- und Querwellen, Schallwellen, lineare Polarisation und elektromagnetisches Spektrum; der Dopplereffekt als Vorschlag zur Vertiefung.',
                'Wave quantities and c = λ·f, longitudinal and transverse waves, sound waves, linear polarisation and the electromagnetic spectrum; the Doppler effect as a suggested extension.',
              ),
              simulations: ['wellen-ausbreitung', 'schall', 'polarisation', 'em-spektrum', 'doppler-effekt'],
            },
            {
              code: '3.3',
              title: L('Phänomene bei der Ausbreitung von Wellen', 'Phenomena of wave propagation'),
              summary: L(
                'Reflexion, Brechung, Beugung und Interferenz, Doppelspalt und Gitter, stehende Wellen; im Leistungskurs zusätzlich der Einzelspalt.',
                'Reflection, refraction, diffraction and interference, double slit and grating, standing waves; single slit in the advanced course.',
              ),
              simulations: ['interferenz', 'doppelspalt', 'stehende-wellen'],
            },
          ],
        },
        {
          code: '4',
          title: L('Quantenphysik und Materie', 'Quantum physics and matter'),
          summary: L(
            'Quantenobjekte wie Photon und Elektron sowie Vorstellungen vom Atom.',
            'Quantum objects such as photons and electrons and models of the atom.',
          ),
          parts: [
            {
              code: '4.1',
              title: L('Quantenobjekte', 'Quantum objects'),
              summary: L(
                'Photoeffekt und Plancksches Wirkungsquantum, Welle-Teilchen-Verhalten, de-Broglie-Wellenlänge und Elektronenbeugungsröhre.',
                'Photoelectric effect and Planck’s constant, wave–particle behaviour, de Broglie wavelength and the electron diffraction tube.',
              ),
              simulations: ['mach-zehnder'],
            },
            {
              code: '4.2',
              title: L('Atomvorstellungen', 'Models of the atom'),
              summary: L(
                'Energieniveaus und Linienspektren, Orbitale; im Leistungskurs zusätzlich Franck-Hertz-Versuch, Röntgenstrahlung, Potentialtopf und Laser.',
                'Energy levels and line spectra, orbitals; Franck–Hertz experiment, X-rays, potential well and laser in the advanced course.',
              ),
              simulations: ['linienspektren', 'potentialtopf', 'tunneleffekt', 'roentgen', 'laser'],
            },
          ],
        },
        {
          code: '5',
          title: L('Physikalisches Praktikum', 'Physics practical'),
          summary: L(
            'Experimente selbstständig planen, durchführen und auswerten, einschließlich Messunsicherheiten (eigener Block oder integrativ).',
            'Planning, carrying out and evaluating experiments independently, including measurement uncertainty (separate block or integrated).',
          ),
          simulations: ['messunsicherheit'],
        },
      ],
    },
    {
      grade: 12,
      sourceUrl: SOURCE,
      note: QUALIFIKATIONSPHASE,
      units: [
        {
          code: '1',
          title: L('System – Erhaltungssätze', 'System – conservation laws'),
          summary: L(
            'Energieformen und Energieerhaltung, Impuls und Impulserhaltung, elastische und unelastische Stöße.',
            'Forms of energy and conservation of energy, momentum and conservation of momentum, elastic and inelastic collisions.',
          ),
        },
        {
          code: '2',
          title: L('Elektrische und magnetische Felder', 'Electric and magnetic fields'),
          summary: L(
            'Elektrische Felder und Kondensator, magnetische Felder und Induktion, Bewegung geladener Teilchen in Feldern.',
            'Electric fields and capacitors, magnetic fields and induction, motion of charged particles in fields.',
          ),
          parts: [
            {
              code: '2.1',
              title: L('Elektrische Felder', 'Electric fields'),
              summary: L(
                'Ladung, Coulombsches Gesetz, elektrische Feldstärke und Feldlinienbilder.',
                'Charge, Coulomb’s law, electric field strength and field line patterns.',
              ),
              simulations: ['ladungen-coulomb', 'feldlinien'],
            },
            {
              code: '2.2',
              title: L('Kondensator', 'Capacitor'),
              summary: L(
                'Kapazität, im Kondensator gespeicherte Energie, Auf- und Entladen.',
                'Capacitance, energy stored in a capacitor, charging and discharging.',
              ),
              simulations: ['kondensator'],
            },
            {
              code: '2.3',
              title: L('Magnetische Felder und Induktion', 'Magnetic fields and induction'),
              summary: L(
                'Lorentzkraft, magnetische Flussdichte, Feld einer Spule, Induktionsgesetz und Lenzsche Regel; im Leistungskurs zusätzlich Selbstinduktion.',
                'Lorentz force, magnetic flux density, field of a coil, law of induction and Lenz’s law; self-induction in the advanced course.',
              ),
              simulations: ['lorentzkraft', 'magnetfeld-spule', 'induktion', 'wechselstrom'],
            },
            {
              code: '2.4',
              title: L('Bewegung geladener Teilchen in Feldern', 'Motion of charged particles in fields'),
              summary: L(
                'Geladene Teilchen in Längs- und Querfeldern, spezifische Ladung des Elektrons; im Leistungskurs zusätzlich Hall-Effekt, Millikan-Versuch, Massenspektrograph und Zyklotron.',
                'Charged particles in longitudinal and transverse fields, specific charge of the electron; Hall effect, Millikan experiment, mass spectrograph and cyclotron in the advanced course.',
              ),
              simulations: ['teilchen-felder', 'lorentzkraft'],
            },
          ],
        },
        {
          code: '3',
          title: L('Schwingungen und Wellen', 'Oscillations and waves'),
          summary: L(
            'Mechanische und elektromagnetische Schwingungen und Wellen sowie Phänomene bei ihrer Ausbreitung.',
            'Mechanical and electromagnetic oscillations and waves and phenomena of their propagation.',
          ),
          parts: [
            {
              code: '3.1',
              title: L('Mechanische und elektromagnetische Schwingungen', 'Mechanical and electromagnetic oscillations'),
              summary: L(
                'Federschwinger und elektromagnetischer Schwingkreis, Dämpfung und Resonanz bei erzwungenen Schwingungen; im Leistungskurs zusätzlich Fadenpendel und Thomsonsche Gleichung.',
                'Spring oscillator and electromagnetic resonant circuit, damping and resonance in forced oscillations; simple pendulum and Thomson’s equation in the advanced course.',
              ),
              simulations: ['federpendel', 'fadenpendel', 'schwingkreis', 'resonanz'],
            },
            {
              code: '3.2',
              title: L('Mechanische und elektromagnetische Wellen', 'Mechanical and electromagnetic waves'),
              summary: L(
                'Kenngrößen von Wellen und c = λ·f, Längs- und Querwellen, Schallwellen, lineare Polarisation und elektromagnetisches Spektrum; der Dopplereffekt als Vorschlag zur Vertiefung.',
                'Wave quantities and c = λ·f, longitudinal and transverse waves, sound waves, linear polarisation and the electromagnetic spectrum; the Doppler effect as a suggested extension.',
              ),
              simulations: ['wellen-ausbreitung', 'polarisation', 'em-spektrum', 'doppler-effekt'],
            },
            {
              code: '3.3',
              title: L('Phänomene bei der Ausbreitung von Wellen', 'Phenomena of wave propagation'),
              summary: L(
                'Reflexion, Brechung, Beugung und Interferenz, Doppelspalt und Gitter, stehende Wellen; im Leistungskurs zusätzlich der Einzelspalt.',
                'Reflection, refraction, diffraction and interference, double slit and grating, standing waves; single slit in the advanced course.',
              ),
              simulations: ['interferenz', 'doppelspalt', 'stehende-wellen'],
            },
          ],
        },
        {
          code: '4',
          title: L('Quantenphysik und Materie', 'Quantum physics and matter'),
          summary: L(
            'Quantenobjekte wie Photon und Elektron sowie Vorstellungen vom Atom.',
            'Quantum objects such as photons and electrons and models of the atom.',
          ),
          parts: [
            {
              code: '4.1',
              title: L('Quantenobjekte', 'Quantum objects'),
              summary: L(
                'Photoeffekt und Plancksches Wirkungsquantum, Welle-Teilchen-Verhalten, de-Broglie-Wellenlänge und Elektronenbeugungsröhre.',
                'Photoelectric effect and Planck’s constant, wave–particle behaviour, de Broglie wavelength and the electron diffraction tube.',
              ),
              simulations: ['photoeffekt', 'elektronenbeugung', 'mach-zehnder'],
            },
            {
              code: '4.2',
              title: L('Atomvorstellungen', 'Models of the atom'),
              summary: L(
                'Energieniveaus und Linienspektren, Orbitale; im Leistungskurs zusätzlich Franck-Hertz-Versuch, Röntgenstrahlung, Potentialtopf und Laser.',
                'Energy levels and line spectra, orbitals; Franck–Hertz experiment, X-rays, potential well and laser in the advanced course.',
              ),
              simulations: ['linienspektren', 'potentialtopf', 'tunneleffekt', 'roentgen', 'laser'],
            },
          ],
        },
        {
          code: '5',
          title: L('Physikalisches Praktikum', 'Physics practical'),
          summary: L(
            'Experimente selbstständig planen, durchführen und auswerten, einschließlich Messunsicherheiten (eigener Block oder integrativ).',
            'Planning, carrying out and evaluating experiments independently, including measurement uncertainty (separate block or integrated).',
          ),
          simulations: ['messunsicherheit'],
        },
      ],
    },
  ],
};
