import { L } from '../helpers';
import type { StateCurriculum } from './types';

/** Startseite des Thüringer Schulportals; die Lehrpläne selbst nennen keinen Link zu ihrer Datei. */
const SOURCE = 'https://www.schulportal-thueringen.de/';

// Hinweise je Jahrgangsstufe: Annahmen der Aufbereitung sichtbar machen (siehe docs/lehrplaene/thueringen-gymnasium-physik.md, Teil E).
const KLASSE_7_8 = L(
  'Klassenstufen 7/8 (Doppelklassenstufe): Der Lehrplan beschreibt die Ziele am Ende von Klasse 8; die Lernbereiche stehen deshalb bei 7 und 8 gleich. Übergang: Klasse 7 lernt ab 2026/27 nach dem Lehrplan Physik und Astronomie 2026, Klasse 8 erst ab 2027/28; im Schuljahr 2026/27 gilt für Klasse 8 noch der Lehrplan Physik 2012.',
  'Grades 7/8 (double grade): the curriculum describes the goals at the end of grade 8, so the units are the same for grades 7 and 8. Transition: grade 7 follows the 2026 physics and astronomy curriculum from 2026/27, grade 8 only from 2027/28; in 2026/27 grade 8 still follows the 2012 physics curriculum.',
);

const KLASSE_9 = L(
  'Übergang: Der Lehrplan Physik und Astronomie 2026 gilt für Klasse 9 ab dem Schuljahr 2028/29. Bis dahin lernt Klasse 9 nach dem Lehrplan Physik 2012.',
  'Transition: the 2026 physics and astronomy curriculum applies to grade 9 from the 2028/29 school year. Until then grade 9 follows the 2012 physics curriculum.',
);

const KLASSE_10 = L(
  'Übergang: Der Lehrplan Physik und Astronomie 2026 gilt für Klasse 10 ab dem Schuljahr 2029/30; bis dahin gilt der Lehrplan Physik 2012. Astronomie (2.3.2) gehört zum Fach Physik und Astronomie.',
  'Transition: the 2026 physics and astronomy curriculum applies to grade 10 from the 2029/30 school year; until then the 2012 physics curriculum applies. Astronomy (2.3.2) is part of the subject physics and astronomy.',
);

const QUALIFIKATIONSPHASE = L(
  'Qualifikationsphase der gymnasialen Oberstufe, wie eine Doppelklassenstufe bei 11 und 12 eingetragen; gilt ab 2026/27. Grundlegendes (gA) und erhöhtes Anforderungsniveau (eA); Inhalte nur auf eA sind in den Kurzbeschreibungen genannt. Die Unterbereiche folgen den Zwischenüberschriften des Lehrplans, die Nummern in Klammern sind von uns vergeben. Die Einführungsphase für Klassenstufe 11S ist nicht abgebildet.',
  'Qualification phase of upper secondary school, entered for grades 11 and 12 like a double grade; applies from 2026/27. Basic (gA) and higher level (eA); content for the higher level only is named in the summaries. The sub-units follow the curriculum’s intermediate headings; the numbers in brackets are our own. The introductory phase for grade 11S is not included.',
);

/**
 * Physik am Thüringer Gymnasium nach zwei Lehrplänen des Thüringer Ministeriums
 * für Bildung, Wissenschaft und Kultur:
 * - „Lehrplan für das Gymnasium – Physik und Astronomie“ 2026 (Klassenstufen
 *   7–10; Inkraftsetzung 2026/27 für Klasse 7, 2027/28 für 8, 2028/29 für 9,
 *   2029/30 für 10),
 * - „Lehrplan für das Gymnasium – Physik gymnasiale Oberstufe“ 2026
 *   (Inkraftsetzung 2026/27 für die Klassenstufen 11S, 11 und 12).
 * Bis zur Inkraftsetzung gilt für Klasse 8–10 der „Lehrplan für den Erwerb der
 * allgemeinen Hochschulreife – Physik“ 2012 (nur für die Übergangshinweise
 * herangezogen).
 *
 * Aufbereitung und Protokoll: docs/lehrplaene/thueringen-gymnasium-physik.{json,md}.
 * G8. Die Doppelklassenstufe 7/8 und die Qualifikationsphase (11/12) stehen bei
 * beiden Jahrgängen gleich. Astronomie ist Teil des Fachs „Physik und
 * Astronomie“ und mit aufgenommen. Nicht abgebildet: die Einführungsphase für
 * Klassenstufe 11S (Schülerinnen und Schüler mit Realschulabschluss). Die
 * Unterbereiche der Oberstufe sind im Lehrplan mit Zwischenüberschriften und
 * a), b), … gegliedert; die Nummern in Klammern sind von uns vergeben.
 *
 * Überschriften der Lernbereiche entsprechen dem Lehrplan; die
 * Kurzbeschreibungen sind eigene Zusammenfassungen. Verbindlich ist der
 * Originaltext.
 */
export const thueringenGymnasiumPhysik: StateCurriculum = {
  id: 'thueringen-gymnasium-physik',
  subject: 'physik',
  slug: L('thueringen-gymnasium', 'thuringia-gymnasium'),
  state: L('Thüringen', 'Thuringia'),
  schoolType: L('Gymnasium', 'Gymnasium'),
  sourceName: 'Lehrplan',
  grades: [
    {
      grade: 7,
      sourceUrl: SOURCE,
      note: KLASSE_7_8,
      units: [
        {
          code: '2.1.1',
          title: L('Physik und Astronomie kennenlernen', 'Getting to know physics and astronomy'),
          summary: L(
            'Einstieg ins Fach: Phänomene beobachten und beschreiben, erste astronomische Beobachtungen, physikalische Größen messen und Experimente dokumentieren.',
            'Introduction to the subject: observing and describing phenomena, first astronomical observations, measuring physical quantities and documenting experiments.',
          ),
          parts: [
            {
              code: '2.1.1.1',
              title: L('Phänomene beobachten, beschreiben', 'Observing and describing phenomena'),
              summary: L(
                'Alltagsphänomene wie Wärmeausdehnung, Schall, Luftdruck, Magnete und Schatten beobachten und beschreiben; Gegenstand und Bedeutung der Astronomie, Orientierung am Himmel.',
                'Observing and describing everyday phenomena such as thermal expansion, sound, air pressure, magnets and shadows; what astronomy studies and why it matters, finding one’s way in the sky.',
              ),
              simulations: ['waermeausdehnung', 'schall', 'druck', 'magnete', 'licht-schatten'],
            },
            {
              code: '2.1.1.2',
              title: L('Experimentieren, Messen und Dokumentieren – physikalische Größen und Maßeinheiten', 'Experimenting, measuring and documenting – physical quantities and units'),
              summary: L(
                'Masse, Volumen und Dichte, Weg, Zeit und Geschwindigkeit, Kraft mit Gewichts- und Reibungskraft, Federdehnung, Auflage- und Schweredruck, Auftrieb und Schwimmen; Messwerte sorgfältig erfassen.',
                'Mass, volume and density, distance, time and speed, force including weight and friction, stretching a spring, contact and hydrostatic pressure, buoyancy and floating; recording measurements carefully.',
              ),
              simulations: ['messunsicherheit', 'dichte-auftrieb', 'bewegungsdiagramme', 'hookesches-gesetz', 'druck'],
            },
          ],
        },
        {
          code: '2.1.2',
          title: L('Lichtausbreitung und Bildentstehung', 'Propagation of light and image formation'),
          summary: L(
            'Schatten, Reflexion, Brechung und Totalreflexion, Zerlegung von weißem Licht; Linsen, Brennweite und Bildkonstruktion, Kamera und Auge.',
            'Shadows, reflection, refraction and total internal reflection, splitting white light; lenses, focal length and ray diagrams, camera and eye.',
          ),
          simulations: ['licht-schatten', 'reflexion', 'brechung', 'farben', 'linsen'],
        },
        {
          code: '2.1.3',
          title: L('Erde, Mond und Raumfahrt', 'Earth, Moon and spaceflight'),
          summary: L(
            'Jahreszeiten, Mondphasen sowie Sonnen- und Mondfinsternisse erklären; Bedingungen für Raumfahrt.',
            'Explaining the seasons, phases of the Moon and solar and lunar eclipses; conditions for spaceflight.',
          ),
          simulations: ['licht-schatten'],
        },
        {
          code: '2.1.4',
          title: L('Energie, Energieerhaltung und Energieentwertung', 'Energy, conservation of energy and energy degradation'),
          summary: L(
            'Arbeit, Leistung und Energie, Energieformen und Energieflussdiagramme, Energieerhaltung und Wirkungsgrad; erneuerbare und nicht erneuerbare Energiequellen.',
            'Work, power and energy, forms of energy and energy flow diagrams, conservation of energy and efficiency; renewable and non-renewable energy sources.',
          ),
          simulations: ['energieerhaltung', 'leistung', 'energieversorgung'],
        },
        {
          code: '2.1.5',
          title: L('Sonnensystem I', 'Solar system I'),
          summary: L(
            'Weltbilder von der Antike bis heute, Entstehung und Aufbau des Sonnensystems, Planeten, Zwergplaneten und Kleinkörper einordnen.',
            'World views from antiquity to today, formation and structure of the solar system, classifying planets, dwarf planets and small bodies.',
          ),
        },
        {
          code: '2.1.6',
          title: L('Elektrizitätslehre', 'Electricity'),
          summary: L(
            'Elektrische Ladung und Kräfte zwischen Ladungen, Stromkreise, Wirkungen und Gefahren des Stroms, Stromstärke und Spannung in Reihen- und Parallelschaltung, Widerstand und ohmsches Gesetz.',
            'Electric charge and forces between charges, circuits, effects and dangers of current, current and voltage in series and parallel circuits, resistance and Ohm’s law.',
          ),
          simulations: ['ladungen-coulomb', 'stromwirkungen', 'einfacher-stromkreis', 'reihe-parallel', 'ohmsches-gesetz'],
        },
        {
          code: '2.1.7',
          title: L('Wärmelehre', 'Heat'),
          summary: L(
            'Temperatur und Teilchenmodell, Wärme und spezifische Wärmekapazität, Wärmeausdehnung und Anomalie des Wassers, Arten der Wärmeübertragung, Aggregatzustände; Klimawandel und Wärmekraftmaschinen.',
            'Temperature and the particle model, heat and specific heat capacity, thermal expansion and the anomaly of water, kinds of heat transfer, states of matter; climate change and heat engines.',
          ),
          simulations: ['teilchenmodell', 'waermeausdehnung', 'waermetransport', 'waermekraftmaschine', 'treibhauseffekt'],
        },
        {
          code: '2.1.8',
          title: L('Magnetismus', 'Magnetism'),
          summary: L(
            'Dauermagnete und Modell der Elementarmagnete, Feldlinien von Magneten, stromdurchflossenen Leitern, Spulen und der Erde; Elektromagnet und Elektromotor.',
            'Permanent magnets and the model of elementary magnets, field lines of magnets, current-carrying wires, coils and the Earth; electromagnets and electric motors.',
          ),
          simulations: ['magnete'],
        },
      ],
    },
    {
      grade: 8,
      sourceUrl: SOURCE,
      note: KLASSE_7_8,
      units: [
        {
          code: '2.1.1',
          title: L('Physik und Astronomie kennenlernen', 'Getting to know physics and astronomy'),
          summary: L(
            'Einstieg ins Fach: Phänomene beobachten und beschreiben, erste astronomische Beobachtungen, physikalische Größen messen und Experimente dokumentieren.',
            'Introduction to the subject: observing and describing phenomena, first astronomical observations, measuring physical quantities and documenting experiments.',
          ),
          parts: [
            {
              code: '2.1.1.1',
              title: L('Phänomene beobachten, beschreiben', 'Observing and describing phenomena'),
              summary: L(
                'Alltagsphänomene wie Wärmeausdehnung, Schall, Luftdruck, Magnete und Schatten beobachten und beschreiben; Gegenstand und Bedeutung der Astronomie, Orientierung am Himmel.',
                'Observing and describing everyday phenomena such as thermal expansion, sound, air pressure, magnets and shadows; what astronomy studies and why it matters, finding one’s way in the sky.',
              ),
              simulations: ['waermeausdehnung', 'schall', 'druck'],
            },
            {
              code: '2.1.1.2',
              title: L('Experimentieren, Messen und Dokumentieren – physikalische Größen und Maßeinheiten', 'Experimenting, measuring and documenting – physical quantities and units'),
              summary: L(
                'Masse, Volumen und Dichte, Weg, Zeit und Geschwindigkeit, Kraft mit Gewichts- und Reibungskraft, Federdehnung, Auflage- und Schweredruck, Auftrieb und Schwimmen; Messwerte sorgfältig erfassen.',
                'Mass, volume and density, distance, time and speed, force including weight and friction, stretching a spring, contact and hydrostatic pressure, buoyancy and floating; recording measurements carefully.',
              ),
              simulations: ['messunsicherheit', 'dichte-auftrieb', 'bewegungsdiagramme', 'hookesches-gesetz', 'druck'],
            },
          ],
        },
        {
          code: '2.1.2',
          title: L('Lichtausbreitung und Bildentstehung', 'Propagation of light and image formation'),
          summary: L(
            'Schatten, Reflexion, Brechung und Totalreflexion, Zerlegung von weißem Licht; Linsen, Brennweite und Bildkonstruktion, Kamera und Auge.',
            'Shadows, reflection, refraction and total internal reflection, splitting white light; lenses, focal length and ray diagrams, camera and eye.',
          ),
          simulations: ['reflexion', 'brechung', 'farben', 'linsen'],
        },
        {
          code: '2.1.3',
          title: L('Erde, Mond und Raumfahrt', 'Earth, Moon and spaceflight'),
          summary: L(
            'Jahreszeiten, Mondphasen sowie Sonnen- und Mondfinsternisse erklären; Bedingungen für Raumfahrt.',
            'Explaining the seasons, phases of the Moon and solar and lunar eclipses; conditions for spaceflight.',
          ),
        },
        {
          code: '2.1.4',
          title: L('Energie, Energieerhaltung und Energieentwertung', 'Energy, conservation of energy and energy degradation'),
          summary: L(
            'Arbeit, Leistung und Energie, Energieformen und Energieflussdiagramme, Energieerhaltung und Wirkungsgrad; erneuerbare und nicht erneuerbare Energiequellen.',
            'Work, power and energy, forms of energy and energy flow diagrams, conservation of energy and efficiency; renewable and non-renewable energy sources.',
          ),
          simulations: ['energieerhaltung', 'leistung', 'energieversorgung'],
        },
        {
          code: '2.1.5',
          title: L('Sonnensystem I', 'Solar system I'),
          summary: L(
            'Weltbilder von der Antike bis heute, Entstehung und Aufbau des Sonnensystems, Planeten, Zwergplaneten und Kleinkörper einordnen.',
            'World views from antiquity to today, formation and structure of the solar system, classifying planets, dwarf planets and small bodies.',
          ),
        },
        {
          code: '2.1.6',
          title: L('Elektrizitätslehre', 'Electricity'),
          summary: L(
            'Elektrische Ladung und Kräfte zwischen Ladungen, Stromkreise, Wirkungen und Gefahren des Stroms, Stromstärke und Spannung in Reihen- und Parallelschaltung, Widerstand und ohmsches Gesetz.',
            'Electric charge and forces between charges, circuits, effects and dangers of current, current and voltage in series and parallel circuits, resistance and Ohm’s law.',
          ),
          simulations: ['ladungen-coulomb', 'stromwirkungen', 'einfacher-stromkreis', 'reihe-parallel', 'ohmsches-gesetz'],
        },
        {
          code: '2.1.7',
          title: L('Wärmelehre', 'Heat'),
          summary: L(
            'Temperatur und Teilchenmodell, Wärme und spezifische Wärmekapazität, Wärmeausdehnung und Anomalie des Wassers, Arten der Wärmeübertragung, Aggregatzustände; Klimawandel und Wärmekraftmaschinen.',
            'Temperature and the particle model, heat and specific heat capacity, thermal expansion and the anomaly of water, kinds of heat transfer, states of matter; climate change and heat engines.',
          ),
          simulations: ['teilchenmodell', 'waermeausdehnung', 'waermetransport', 'waermekraftmaschine', 'treibhauseffekt'],
        },
        {
          code: '2.1.8',
          title: L('Magnetismus', 'Magnetism'),
          summary: L(
            'Dauermagnete und Modell der Elementarmagnete, Feldlinien von Magneten, stromdurchflossenen Leitern, Spulen und der Erde; Elektromagnet und Elektromotor.',
            'Permanent magnets and the model of elementary magnets, field lines of magnets, current-carrying wires, coils and the Earth; electromagnets and electric motors.',
          ),
          simulations: ['magnetfeld-spule'],
        },
      ],
    },
    {
      grade: 9,
      sourceUrl: SOURCE,
      note: KLASSE_9,
      units: [
        {
          code: '2.2.1',
          title: L('Versorgung mit elektrischer Energie', 'Supply of electrical energy'),
          summary: L(
            'Wie elektrische Energie erzeugt, umgewandelt und im Alltag genutzt wird: Induktion, Halbleiter und Solarzellen, Kraftwerke und Energiekosten.',
            'How electrical energy is generated, converted and used in everyday life: induction, semiconductors and solar cells, power stations and energy costs.',
          ),
          parts: [
            {
              code: '2.2.1.1',
              title: L('Induktion, Generator und Transformator', 'Induction, generator and transformer'),
              summary: L(
                'Induktionsspannung durch Änderung des Magnetfelds, Aufbau und Wirkungsweise von Generator und Transformator.',
                'Induced voltage from a changing magnetic field, design and operation of generators and transformers.',
              ),
              simulations: ['induktion'],
            },
            {
              code: '2.2.1.2',
              title: L('Halbleiter und Solarzelle', 'Semiconductors and solar cells'),
              summary: L(
                'Leitungsvorgänge in Halbleitern, Diode und Solarzelle als Bauteile.',
                'Conduction in semiconductors, diodes and solar cells as components.',
              ),
              simulations: ['diode-transistor'],
            },
            {
              code: '2.2.1.3',
              title: L('Elektrische Energie und Leistung im Alltag', 'Electrical energy and power in everyday life'),
              summary: L(
                'Stromnetz und Kraftwerkstypen, elektrische Leistung P = U · I, Energiebedarf und Energiekosten im Haushalt.',
                'The power grid and types of power station, electrical power P = U · I, energy demand and energy costs at home.',
              ),
              simulations: ['energieversorgung'],
            },
          ],
        },
        {
          code: '2.2.2',
          title: L('Bewegungen und Kräfte', 'Motion and forces'),
          summary: L(
            'Bewegungen mit Diagrammen und Gleichungen beschreiben und Kräfte als ihre Ursache verstehen.',
            'Describing motion with graphs and equations and understanding forces as its cause.',
          ),
          parts: [
            {
              code: '2.2.2.1',
              title: L('Bewegungen beschreiben', 'Describing motion'),
              summary: L(
                'Gleichförmige und gleichmäßig beschleunigte Bewegung, freier Fall, Kreisbewegung und waagerechter Wurf in Diagrammen und Gleichungen.',
                'Uniform and uniformly accelerated motion, free fall, circular motion and horizontal projection in graphs and equations.',
              ),
              simulations: ['bewegungsdiagramme', 'freier-fall', 'kreisbewegung', 'schiefer-wurf'],
            },
            {
              code: '2.2.2.2',
              title: L('Kraft als Ursache für Bewegungen', 'Force as the cause of motion'),
              summary: L(
                'Kraft als Vektor, Trägheit, Grundgesetz der Mechanik und Wechselwirkung, Kräfte zusammensetzen und zerlegen (geneigte Ebene), Radialkraft.',
                'Force as a vector, inertia, Newton’s second law and interaction, adding and resolving forces (inclined plane), centripetal force.',
              ),
              simulations: ['newtonsche-gesetze', 'kraefteaddition', 'schiefe-ebene', 'kreisbewegung'],
            },
          ],
        },
        {
          code: '2.2.3',
          title: L('Sonnensystem II', 'Solar system II'),
          summary: L(
            'Gravitationsgesetz und Wirkungen der Gravitation wie Gezeiten; Bewegung der Himmelskörper nach den keplerschen Gesetzen.',
            'The law of gravitation and its effects such as tides; motion of celestial bodies according to Kepler’s laws.',
          ),
          simulations: ['planetenbahnen'],
        },
      ],
    },
    {
      grade: 10,
      sourceUrl: SOURCE,
      note: KLASSE_10,
      units: [
        {
          code: '2.3.1',
          title: L('Bedeutung von Radioaktivität', 'Significance of radioactivity'),
          summary: L(
            'Aufbau des Atoms und Isotope, Arten ionisierender Strahlung, Zerfallsgleichungen, Halbwertszeit und Aktivität, Strahlenschutz; Kernspaltung und Kernfusion qualitativ.',
            'Structure of the atom and isotopes, kinds of ionising radiation, decay equations, half-life and activity, radiation protection; nuclear fission and fusion qualitatively.',
          ),
          simulations: ['radioaktiver-zerfall', 'kernspaltung', 'strahlenschutz'],
        },
        {
          code: '2.3.2',
          title: L('Objekte und Strukturen im Kosmos', 'Objects and structures in the cosmos'),
          summary: L(
            'Die Sonne als Stern, Entwicklung der Sterne und die großen Strukturen des Universums.',
            'The Sun as a star, the evolution of stars and the large-scale structures of the universe.',
          ),
          parts: [
            {
              code: '2.3.2.1',
              title: L('Die Sonne und andere Sterne', 'The Sun and other stars'),
              summary: L(
                'Aufbau der Sonne, Entstehung von Licht im Atom, Kernfusion als Energiequelle; Entfernungsbestimmung, Sternentstehung, Entwicklung und Endstadien je nach Masse, Sternfarbe und Temperatur.',
                'Structure of the Sun, how light is produced in the atom, nuclear fusion as the energy source; measuring distances, star formation, evolution and end stages depending on mass, star colour and temperature.',
              ),
              simulations: ['hr-diagramm', 'linienspektren', 'kernspaltung'],
            },
            {
              code: '2.3.2.2',
              title: L('Das Universum', 'The universe'),
              summary: L(
                'Entstehung und Entwicklung des Universums, Aufbau der Milchstraße und Einordnung des Sonnensystems in größere Strukturen.',
                'Origin and development of the universe, structure of the Milky Way and how the solar system fits into larger structures.',
              ),
              simulations: ['hubble'],
            },
          ],
        },
        {
          code: '2.3.3',
          title: L('Erhaltungssätze', 'Conservation laws'),
          summary: L(
            'Mechanische Arbeit und Goldene Regel der Mechanik, Energieerhaltung mit Lage- und Bewegungsenergie, Impuls als Erhaltungsgröße.',
            'Mechanical work and the golden rule of mechanics, conservation of energy with potential and kinetic energy, momentum as a conserved quantity.',
          ),
          simulations: ['hebelgesetz', 'energieerhaltung', 'leistung', 'stoesse'],
        },
        {
          code: '2.3.4',
          title: L('Mechanische Schwingungen und Wellen', 'Mechanical oscillations and waves'),
          summary: L(
            'Schwingungen mit ihren Kenngrößen und Energieumwandlungen, gedämpft und ungedämpft; Wellen als Ausbreitung von Schwingungen, Schall und Töne.',
            'Oscillations with their characteristic quantities and energy conversions, damped and undamped; waves as spreading oscillations, sound and tones.',
          ),
          simulations: ['fadenpendel', 'federpendel', 'wellen-ausbreitung', 'schall', 'kleine-schritte'],
        },
        {
          code: '2.3.5',
          title: L('Elektromagnetische Wellen in Natur und Technik', 'Electromagnetic waves in nature and technology'),
          summary: L(
            'Das elektromagnetische Spektrum und die Bedeutung der Strahlung für das Klima der Erde.',
            'The electromagnetic spectrum and the role of radiation in the Earth’s climate.',
          ),
          parts: [
            {
              code: '2.3.5.1',
              title: L('Elektromagnetisches Spektrum', 'Electromagnetic spectrum'),
              summary: L(
                'Licht als Welle, Farbe und Wellenlänge, Infrarot, Ultraviolett und weitere Bereiche im Spektrum einordnen und nachweisen.',
                'Light as a wave, colour and wavelength, placing infrared, ultraviolet and other ranges in the spectrum and detecting them.',
              ),
              simulations: ['em-spektrum', 'farben'],
            },
            {
              code: '2.3.5.2',
              title: L('Strahlungshaushalt der Erde', 'The Earth’s radiation budget'),
              summary: L(
                'Wechselwirkung von Strahlung mit Materie, Energiebilanz der Erde, natürlicher und vom Menschen verstärkter Treibhauseffekt.',
                'Interaction of radiation with matter, the Earth’s energy balance, the natural and the human-enhanced greenhouse effect.',
              ),
              simulations: ['waermetransport', 'treibhauseffekt'],
            },
          ],
        },
      ],
    },
    {
      grade: 11,
      sourceUrl: SOURCE,
      note: QUALIFIKATIONSPHASE,
      units: [
        {
          code: '2.2.1',
          title: L('Inhaltsbereich: Elektrische und magnetische Felder', 'Content area: electric and magnetic fields'),
          summary: L(
            'Das Feldkonzept für elektrische und magnetische Wechselwirkungen, geladene Teilchen in Feldern und die elektromagnetische Induktion.',
            'The field concept for electric and magnetic interactions, charged particles in fields and electromagnetic induction.',
          ),
          parts: [
            {
              code: '2.2.1 (1)',
              title: L('Elektrisches Feld', 'Electric field'),
              summary: L(
                'Ladung und Stromstärke, Feldlinienbilder und Feldstärke, Spannung und Energie im Feld, Kondensator mit Kapazität, Laden und Entladen, Millikan-Versuch, Teilchen im elektrischen Feld. Auf eA zusätzlich coulombsches Gesetz, Radialfeld und Potential.',
                'Charge and current, field line patterns and field strength, voltage and energy in the field, capacitors with capacitance, charging and discharging, Millikan’s experiment, particles in an electric field. At the higher level also Coulomb’s law, radial fields and potential.',
              ),
              simulations: ['ladungen-coulomb', 'feldlinien', 'kondensator', 'teilchen-felder'],
            },
            {
              code: '2.2.1 (2)',
              title: L('Magnetisches Feld', 'Magnetic field'),
              summary: L(
                'Oersted-Versuch, Feldlinienbilder, magnetische Flussdichte und Spulenfeld, Lorentzkraft und Kreisbahnen geladener Teilchen, spezifische Ladung des Elektrons. Auf eA zusätzlich Hall-Effekt, Geschwindigkeitsfilter, Massenspektrograph und Zyklotron.',
                'Oersted’s experiment, field line patterns, magnetic flux density and the field of a coil, Lorentz force and circular paths of charged particles, specific charge of the electron. At the higher level also the Hall effect, velocity filter, mass spectrometer and cyclotron.',
              ),
              simulations: ['magnetfeld-spule', 'lorentzkraft', 'teilchen-felder'],
            },
            {
              code: '2.2.1 (3)',
              title: L('Vergleich von Feldern/Systematisierung', 'Comparing fields/systematisation'),
              summary: L(
                'Elektrisches und magnetisches Feld nach Kriterien vergleichen; auf eA auch mit dem Gravitationsfeld zu einem allgemeinen Feldkonzept verbinden.',
                'Comparing electric and magnetic fields by criteria; at the higher level also linking them with the gravitational field into a general field concept.',
              ),
            },
            {
              code: '2.2.1 (4)',
              title: L('elektromagnetische Induktion', 'Electromagnetic induction'),
              summary: L(
                'Magnetischer Fluss und Induktionsgesetz, lenzsche Regel, Generator und Transformator, Selbstinduktion und Magnetfeld als Energiespeicher.',
                'Magnetic flux and Faraday’s law, Lenz’s law, generators and transformers, self-induction and the magnetic field as an energy store.',
              ),
              simulations: ['induktion', 'wechselstrom'],
            },
          ],
        },
        {
          code: '2.2.2',
          title: L('Inhaltsbereich: Mechanische und elektromagnetische Schwingungen und Wellen', 'Content area: mechanical and electromagnetic oscillations and waves'),
          summary: L(
            'Harmonische Schwingungen in Mechanik und Schwingkreis, Ausbreitung und Eigenschaften mechanischer und elektromagnetischer Wellen und das Wellenmodell des Lichts.',
            'Harmonic oscillations in mechanics and in the LC circuit, propagation and properties of mechanical and electromagnetic waves and the wave model of light.',
          ),
          parts: [
            {
              code: '2.2.2 (1)',
              title: L('Schwingungen: Mechanische Schwingungen', 'Oscillations: mechanical oscillations'),
              summary: L(
                'Harmonische Schwingung mit y(t), v(t) und a(t), Schwingungsdauer von Federschwinger und Fadenpendel, Energie, Dämpfung und Resonanz.',
                'Harmonic oscillation with y(t), v(t) and a(t), period of a spring oscillator and a pendulum, energy, damping and resonance.',
              ),
              simulations: ['fadenpendel', 'federpendel', 'resonanz', 'doppelpendel', 'kleine-schritte'],
            },
            {
              code: '2.2.2 (2)',
              title: L('Schwingungen: Elektromagnetische Schwingungen', 'Oscillations: electromagnetic oscillations'),
              summary: L(
                'Aufbau und Ablauf der Schwingung im Schwingkreis, Energieumwandlung und Anwendungen; auf eA Resonanz bei erzwungenen Schwingungen.',
                'Design and course of the oscillation in an LC circuit, energy conversion and applications; at the higher level resonance in forced oscillations.',
              ),
              simulations: ['schwingkreis', 'resonanz'],
            },
            {
              code: '2.2.2 (3)',
              title: L('Eigenschaften und Ausbreitung von Wellen: Mechanische Wellen', 'Properties and propagation of waves: mechanical waves'),
              summary: L(
                'Quer- und Längswellen, c = λ · f, Reflexion, Brechung, Beugung und Interferenz, stehende Wellen; auf eA akustischer Dopplereffekt.',
                'Transverse and longitudinal waves, c = λ · f, reflection, refraction, diffraction and interference, standing waves; at the higher level the acoustic Doppler effect.',
              ),
              simulations: ['wellen-ausbreitung', 'schall', 'interferenz', 'stehende-wellen', 'doppler-effekt'],
            },
            {
              code: '2.2.2 (4)',
              title: L('Eigenschaften und Ausbreitung von Wellen: Elektromagnetische Wellen', 'Properties and propagation of waves: electromagnetic waves'),
              summary: L(
                'Hertzscher Dipol als offener Schwingkreis, Eigenschaften elektromagnetischer Wellen in Analogie zu mechanischen, Frequenzbereiche im Überblick.',
                'The Hertzian dipole as an open oscillating circuit, properties of electromagnetic waves by analogy with mechanical ones, overview of frequency ranges.',
              ),
              simulations: ['em-spektrum', 'polarisation'],
            },
            {
              code: '2.2.2 (5)',
              title: L('Eigenschaften und Ausbreitung von Wellen: Wellenmodell des Lichts', 'Properties and propagation of waves: wave model of light'),
              summary: L(
                'Licht als Welle, Spektrum, Beugung und Interferenz an Doppelspalt und Gitter, Polarisation und ihre Anwendungen; auf eA auch Einzelspalt und Interferometer.',
                'Light as a wave, spectrum, diffraction and interference at double slits and gratings, polarisation and its applications; at the higher level also single slits and interferometers.',
              ),
              simulations: ['doppelspalt', 'polarisation', 'em-spektrum'],
            },
          ],
        },
        {
          code: '2.2.3',
          title: L('Inhaltsbereich: Spezielle Relativitätstheorie', 'Content area: special relativity'),
          summary: L(
            'Grundideen und Folgen der speziellen Relativitätstheorie.',
            'Basic ideas and consequences of special relativity.',
          ),
          parts: [
            {
              code: '2.2.3 (1)',
              title: L('Kinematische Grundlagen der speziellen Relativitätstheorie', 'Kinematic foundations of special relativity'),
              summary: L(
                'Michelson-Experiment und einsteinsche Postulate, Zeitdilatation und Längenkontraktion und Experimente, die sie belegen.',
                'The Michelson experiment and Einstein’s postulates, time dilation and length contraction and experiments that confirm them.',
              ),
              simulations: ['zeitdilatation', 'minkowski'],
            },
            {
              code: '2.2.3 (2)',
              title: L('Dynamik der speziellen Relativitätstheorie', 'Dynamics of special relativity'),
              summary: L(
                'Relativistische Masse, relativistischer Impuls, Masse-Energie-Beziehung und Energieerhaltung unter relativistischen Bedingungen.',
                'Relativistic mass, relativistic momentum, mass-energy equivalence and conservation of energy under relativistic conditions.',
              ),
              simulations: ['zeitdilatation'],
            },
          ],
        },
        {
          code: '2.2.4',
          title: L('Inhaltsbereich: Quantenphysik und Materie', 'Content area: quantum physics and matter'),
          summary: L(
            'Licht und Elektronen als Quantenobjekte, Atommodelle und Kernphysik.',
            'Light and electrons as quantum objects, atomic models and nuclear physics.',
          ),
          parts: [
            {
              code: '2.2.4 (1)',
              title: L('Quantenobjekte', 'Quantum objects'),
              summary: L(
                'Fotoeffekt und Photonen, Compton-Effekt, Materiewellen nach de Broglie und Elektronenbeugung, Wesenszüge der Quantenphysik an Einzelquanten. Auf eA zusätzlich Wellenfunktion, Quantenradierer und Verschränkung.',
                'The photoelectric effect and photons, the Compton effect, de Broglie matter waves and electron diffraction, key features of quantum physics with single quanta. At the higher level also the wave function, the quantum eraser and entanglement.',
              ),
              simulations: ['roentgen', 'mach-zehnder'],
            },
            {
              code: '2.2.4 (2)',
              title: L('Atomvorstellungen: Physik der Atomhülle', 'Atomic models: physics of the electron shell'),
              summary: L(
                'Rutherfords Streuversuch, Linienspektrum und Energieniveaus des Wasserstoffatoms, bohrsches Modell, Röntgenstrahlung und Laser. Auf eA zusätzlich Orbitale und Potentialtopf.',
                'Rutherford’s scattering experiment, line spectrum and energy levels of hydrogen, Bohr’s model, X-rays and lasers. At the higher level also orbitals and the potential well.',
              ),
              simulations: ['linienspektren', 'potentialtopf', 'tunneleffekt', 'roentgen', 'laser'],
            },
            {
              code: '2.2.4 (3)',
              title: L('Atomvorstellungen: Kernphysik', 'Atomic models: nuclear physics'),
              summary: L(
                'Kernkräfte, Massendefekt und Bindungsenergie, Kernreaktionen, Zerfallsreihen, Zerfallsgesetz und Aktivität. Auf eA zusätzlich Kettenreaktion, Reaktor und C-14-Methode.',
                'Nuclear forces, mass defect and binding energy, nuclear reactions, decay series, the law of decay and activity. At the higher level also chain reactions, reactors and carbon-14 dating.',
              ),
              simulations: ['radioaktiver-zerfall', 'kernspaltung'],
            },
          ],
        },
        {
          code: '2.2.5',
          title: L('Inhaltsbereich: Thermodynamik', 'Content area: thermodynamics'),
          summary: L(
            'Zustände und Zustandsänderungen von Gasen und die Hauptsätze der Thermodynamik.',
            'States and changes of state of gases and the laws of thermodynamics.',
          ),
          parts: [
            {
              code: '2.2.5 (1)',
              title: L('Grundlagen der Thermodynamik', 'Foundations of thermodynamics'),
              summary: L(
                'Zustand und Zustandsänderungen thermodynamischer Systeme beschreiben und mit dem Teilchenmodell deuten.',
                'Describing the state and changes of state of thermodynamic systems and interpreting them with the particle model.',
              ),
              simulations: ['gasgesetze'],
            },
            {
              code: '2.2.5 (2)',
              title: L('Zustandsänderungen des idealen Gases', 'Changes of state of an ideal gas'),
              summary: L(
                'Modell ideales Gas, Zusammenhang von Druck, Volumen und Temperatur, isochore, isobare und isotherme Zustandsänderung, Diagramme.',
                'The ideal gas model, the relationship between pressure, volume and temperature, isochoric, isobaric and isothermal processes, graphs.',
              ),
              simulations: ['gasgesetze'],
            },
            {
              code: '2.2.5 (3)',
              title: L('Hauptsätze der Thermodynamik', 'Laws of thermodynamics'),
              summary: L(
                '1. Hauptsatz für Zustandsänderungen, Wärmekraftmaschinen und Wärmepumpen mit Energieflussdiagramm und Wirkungsgrad; auf eA Volumenarbeit und stirlingscher Kreisprozess.',
                'First law for changes of state, heat engines and heat pumps with energy flow diagrams and efficiency; at the higher level work done by volume change and the Stirling cycle.',
              ),
              simulations: ['energieversorgung', 'waermekraftmaschine'],
            },
          ],
        },
        {
          code: '2.2.6',
          title: L('Verbindliche Schwerpunkte für Schülerexperimente', 'Compulsory focal points for student experiments'),
          summary: L(
            'Pflichtexperimente zu Kondensator, Federschwinger, Fadenpendel und gedämpfter Schwingung, mit Blick auf Messunsicherheiten und digitale Messwerterfassung.',
            'Compulsory experiments on capacitors, spring oscillators, pendulums and damped oscillations, paying attention to measurement uncertainty and digital data logging.',
          ),
          simulations: ['kondensator', 'federpendel', 'fadenpendel', 'messunsicherheit'],
        },
      ],
    },
    {
      grade: 12,
      sourceUrl: SOURCE,
      note: QUALIFIKATIONSPHASE,
      units: [
        {
          code: '2.2.1',
          title: L('Inhaltsbereich: Elektrische und magnetische Felder', 'Content area: electric and magnetic fields'),
          summary: L(
            'Das Feldkonzept für elektrische und magnetische Wechselwirkungen, geladene Teilchen in Feldern und die elektromagnetische Induktion.',
            'The field concept for electric and magnetic interactions, charged particles in fields and electromagnetic induction.',
          ),
          parts: [
            {
              code: '2.2.1 (1)',
              title: L('Elektrisches Feld', 'Electric field'),
              summary: L(
                'Ladung und Stromstärke, Feldlinienbilder und Feldstärke, Spannung und Energie im Feld, Kondensator mit Kapazität, Laden und Entladen, Millikan-Versuch, Teilchen im elektrischen Feld. Auf eA zusätzlich coulombsches Gesetz, Radialfeld und Potential.',
                'Charge and current, field line patterns and field strength, voltage and energy in the field, capacitors with capacitance, charging and discharging, Millikan’s experiment, particles in an electric field. At the higher level also Coulomb’s law, radial fields and potential.',
              ),
              simulations: ['ladungen-coulomb', 'feldlinien', 'kondensator', 'teilchen-felder'],
            },
            {
              code: '2.2.1 (2)',
              title: L('Magnetisches Feld', 'Magnetic field'),
              summary: L(
                'Oersted-Versuch, Feldlinienbilder, magnetische Flussdichte und Spulenfeld, Lorentzkraft und Kreisbahnen geladener Teilchen, spezifische Ladung des Elektrons. Auf eA zusätzlich Hall-Effekt, Geschwindigkeitsfilter, Massenspektrograph und Zyklotron.',
                'Oersted’s experiment, field line patterns, magnetic flux density and the field of a coil, Lorentz force and circular paths of charged particles, specific charge of the electron. At the higher level also the Hall effect, velocity filter, mass spectrometer and cyclotron.',
              ),
              simulations: ['magnetfeld-spule', 'lorentzkraft', 'teilchen-felder'],
            },
            {
              code: '2.2.1 (3)',
              title: L('Vergleich von Feldern/Systematisierung', 'Comparing fields/systematisation'),
              summary: L(
                'Elektrisches und magnetisches Feld nach Kriterien vergleichen; auf eA auch mit dem Gravitationsfeld zu einem allgemeinen Feldkonzept verbinden.',
                'Comparing electric and magnetic fields by criteria; at the higher level also linking them with the gravitational field into a general field concept.',
              ),
            },
            {
              code: '2.2.1 (4)',
              title: L('elektromagnetische Induktion', 'Electromagnetic induction'),
              summary: L(
                'Magnetischer Fluss und Induktionsgesetz, lenzsche Regel, Generator und Transformator, Selbstinduktion und Magnetfeld als Energiespeicher.',
                'Magnetic flux and Faraday’s law, Lenz’s law, generators and transformers, self-induction and the magnetic field as an energy store.',
              ),
              simulations: ['induktion', 'wechselstrom'],
            },
          ],
        },
        {
          code: '2.2.2',
          title: L('Inhaltsbereich: Mechanische und elektromagnetische Schwingungen und Wellen', 'Content area: mechanical and electromagnetic oscillations and waves'),
          summary: L(
            'Harmonische Schwingungen in Mechanik und Schwingkreis, Ausbreitung und Eigenschaften mechanischer und elektromagnetischer Wellen und das Wellenmodell des Lichts.',
            'Harmonic oscillations in mechanics and in the LC circuit, propagation and properties of mechanical and electromagnetic waves and the wave model of light.',
          ),
          parts: [
            {
              code: '2.2.2 (1)',
              title: L('Schwingungen: Mechanische Schwingungen', 'Oscillations: mechanical oscillations'),
              summary: L(
                'Harmonische Schwingung mit y(t), v(t) und a(t), Schwingungsdauer von Federschwinger und Fadenpendel, Energie, Dämpfung und Resonanz.',
                'Harmonic oscillation with y(t), v(t) and a(t), period of a spring oscillator and a pendulum, energy, damping and resonance.',
              ),
              simulations: ['fadenpendel', 'federpendel', 'resonanz', 'kleine-schritte'],
            },
            {
              code: '2.2.2 (2)',
              title: L('Schwingungen: Elektromagnetische Schwingungen', 'Oscillations: electromagnetic oscillations'),
              summary: L(
                'Aufbau und Ablauf der Schwingung im Schwingkreis, Energieumwandlung und Anwendungen; auf eA Resonanz bei erzwungenen Schwingungen.',
                'Design and course of the oscillation in an LC circuit, energy conversion and applications; at the higher level resonance in forced oscillations.',
              ),
              simulations: ['schwingkreis', 'resonanz'],
            },
            {
              code: '2.2.2 (3)',
              title: L('Eigenschaften und Ausbreitung von Wellen: Mechanische Wellen', 'Properties and propagation of waves: mechanical waves'),
              summary: L(
                'Quer- und Längswellen, c = λ · f, Reflexion, Brechung, Beugung und Interferenz, stehende Wellen; auf eA akustischer Dopplereffekt.',
                'Transverse and longitudinal waves, c = λ · f, reflection, refraction, diffraction and interference, standing waves; at the higher level the acoustic Doppler effect.',
              ),
              simulations: ['wellen-ausbreitung', 'interferenz', 'stehende-wellen', 'doppler-effekt'],
            },
            {
              code: '2.2.2 (4)',
              title: L('Eigenschaften und Ausbreitung von Wellen: Elektromagnetische Wellen', 'Properties and propagation of waves: electromagnetic waves'),
              summary: L(
                'Hertzscher Dipol als offener Schwingkreis, Eigenschaften elektromagnetischer Wellen in Analogie zu mechanischen, Frequenzbereiche im Überblick.',
                'The Hertzian dipole as an open oscillating circuit, properties of electromagnetic waves by analogy with mechanical ones, overview of frequency ranges.',
              ),
              simulations: ['em-spektrum', 'polarisation'],
            },
            {
              code: '2.2.2 (5)',
              title: L('Eigenschaften und Ausbreitung von Wellen: Wellenmodell des Lichts', 'Properties and propagation of waves: wave model of light'),
              summary: L(
                'Licht als Welle, Spektrum, Beugung und Interferenz an Doppelspalt und Gitter, Polarisation und ihre Anwendungen; auf eA auch Einzelspalt und Interferometer.',
                'Light as a wave, spectrum, diffraction and interference at double slits and gratings, polarisation and its applications; at the higher level also single slits and interferometers.',
              ),
              simulations: ['doppelspalt', 'polarisation', 'em-spektrum'],
            },
          ],
        },
        {
          code: '2.2.3',
          title: L('Inhaltsbereich: Spezielle Relativitätstheorie', 'Content area: special relativity'),
          summary: L(
            'Grundideen und Folgen der speziellen Relativitätstheorie.',
            'Basic ideas and consequences of special relativity.',
          ),
          parts: [
            {
              code: '2.2.3 (1)',
              title: L('Kinematische Grundlagen der speziellen Relativitätstheorie', 'Kinematic foundations of special relativity'),
              summary: L(
                'Michelson-Experiment und einsteinsche Postulate, Zeitdilatation und Längenkontraktion und Experimente, die sie belegen.',
                'The Michelson experiment and Einstein’s postulates, time dilation and length contraction and experiments that confirm them.',
              ),
              simulations: ['zeitdilatation', 'minkowski'],
            },
            {
              code: '2.2.3 (2)',
              title: L('Dynamik der speziellen Relativitätstheorie', 'Dynamics of special relativity'),
              summary: L(
                'Relativistische Masse, relativistischer Impuls, Masse-Energie-Beziehung und Energieerhaltung unter relativistischen Bedingungen.',
                'Relativistic mass, relativistic momentum, mass-energy equivalence and conservation of energy under relativistic conditions.',
              ),
              simulations: ['zeitdilatation'],
            },
          ],
        },
        {
          code: '2.2.4',
          title: L('Inhaltsbereich: Quantenphysik und Materie', 'Content area: quantum physics and matter'),
          summary: L(
            'Licht und Elektronen als Quantenobjekte, Atommodelle und Kernphysik.',
            'Light and electrons as quantum objects, atomic models and nuclear physics.',
          ),
          parts: [
            {
              code: '2.2.4 (1)',
              title: L('Quantenobjekte', 'Quantum objects'),
              summary: L(
                'Fotoeffekt und Photonen, Compton-Effekt, Materiewellen nach de Broglie und Elektronenbeugung, Wesenszüge der Quantenphysik an Einzelquanten. Auf eA zusätzlich Wellenfunktion, Quantenradierer und Verschränkung.',
                'The photoelectric effect and photons, the Compton effect, de Broglie matter waves and electron diffraction, key features of quantum physics with single quanta. At the higher level also the wave function, the quantum eraser and entanglement.',
              ),
              simulations: ['photoeffekt', 'elektronenbeugung', 'roentgen', 'mach-zehnder'],
            },
            {
              code: '2.2.4 (2)',
              title: L('Atomvorstellungen: Physik der Atomhülle', 'Atomic models: physics of the electron shell'),
              summary: L(
                'Rutherfords Streuversuch, Linienspektrum und Energieniveaus des Wasserstoffatoms, bohrsches Modell, Röntgenstrahlung und Laser. Auf eA zusätzlich Orbitale und Potentialtopf.',
                'Rutherford’s scattering experiment, line spectrum and energy levels of hydrogen, Bohr’s model, X-rays and lasers. At the higher level also orbitals and the potential well.',
              ),
              simulations: ['linienspektren', 'potentialtopf', 'tunneleffekt', 'roentgen', 'laser'],
            },
            {
              code: '2.2.4 (3)',
              title: L('Atomvorstellungen: Kernphysik', 'Atomic models: nuclear physics'),
              summary: L(
                'Kernkräfte, Massendefekt und Bindungsenergie, Kernreaktionen, Zerfallsreihen, Zerfallsgesetz und Aktivität. Auf eA zusätzlich Kettenreaktion, Reaktor und C-14-Methode.',
                'Nuclear forces, mass defect and binding energy, nuclear reactions, decay series, the law of decay and activity. At the higher level also chain reactions, reactors and carbon-14 dating.',
              ),
              simulations: ['radioaktiver-zerfall', 'kernspaltung'],
            },
          ],
        },
        {
          code: '2.2.5',
          title: L('Inhaltsbereich: Thermodynamik', 'Content area: thermodynamics'),
          summary: L(
            'Zustände und Zustandsänderungen von Gasen und die Hauptsätze der Thermodynamik.',
            'States and changes of state of gases and the laws of thermodynamics.',
          ),
          parts: [
            {
              code: '2.2.5 (1)',
              title: L('Grundlagen der Thermodynamik', 'Foundations of thermodynamics'),
              summary: L(
                'Zustand und Zustandsänderungen thermodynamischer Systeme beschreiben und mit dem Teilchenmodell deuten.',
                'Describing the state and changes of state of thermodynamic systems and interpreting them with the particle model.',
              ),
              simulations: ['gasgesetze'],
            },
            {
              code: '2.2.5 (2)',
              title: L('Zustandsänderungen des idealen Gases', 'Changes of state of an ideal gas'),
              summary: L(
                'Modell ideales Gas, Zusammenhang von Druck, Volumen und Temperatur, isochore, isobare und isotherme Zustandsänderung, Diagramme.',
                'The ideal gas model, the relationship between pressure, volume and temperature, isochoric, isobaric and isothermal processes, graphs.',
              ),
              simulations: ['gasgesetze'],
            },
            {
              code: '2.2.5 (3)',
              title: L('Hauptsätze der Thermodynamik', 'Laws of thermodynamics'),
              summary: L(
                '1. Hauptsatz für Zustandsänderungen, Wärmekraftmaschinen und Wärmepumpen mit Energieflussdiagramm und Wirkungsgrad; auf eA Volumenarbeit und stirlingscher Kreisprozess.',
                'First law for changes of state, heat engines and heat pumps with energy flow diagrams and efficiency; at the higher level work done by volume change and the Stirling cycle.',
              ),
              simulations: ['energieversorgung', 'waermekraftmaschine'],
            },
          ],
        },
        {
          code: '2.2.6',
          title: L('Verbindliche Schwerpunkte für Schülerexperimente', 'Compulsory focal points for student experiments'),
          summary: L(
            'Pflichtexperimente zu Kondensator, Federschwinger, Fadenpendel und gedämpfter Schwingung, mit Blick auf Messunsicherheiten und digitale Messwerterfassung.',
            'Compulsory experiments on capacitors, spring oscillators, pendulums and damped oscillations, paying attention to measurement uncertainty and digital data logging.',
          ),
          simulations: ['kondensator', 'federpendel', 'fadenpendel', 'messunsicherheit'],
        },
      ],
    },
  ],
};
