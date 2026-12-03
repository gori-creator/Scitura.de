# Mecklenburg-Vorpommern · Gymnasium · Physik – Lehrplan-Aufbereitung mit Simulationszuordnung

Aufbereitung der Rahmenpläne Physik für Mecklenburg-Vorpommern (Orientierungsstufe Klasse 6, Sekundarbereich I Gymnasium Klassen 7–10, Qualifikationsphase der gymnasialen Oberstufe; jeweils Erprobungsfassung 2022) für die Länderansicht der Seite: Gliederung nach Jahrgangsstufen und Themen, Kurzbeschreibungen in eigenen Worten, Zuordnung der fertigen Simulationen. Verbindlich ist der Originaltext.

## Quellen

| Teil | Datei (Titel) | Ausgabe/Stand | Herausgeber | verwendet für |
|---|---|---|---|---|
| Orientierungsstufe | „Rahmenplan Orientierungsstufe, Klasse 6 – Physik“ (`MV_Physik_Orientierungsstufe_Klasse6.pdf`) | 2022 – Erprobungsfassung –, Stand Juli 2022 | Ministerium für Bildung und Kindertagesförderung M-V, Institut für Qualitätsentwicklung (IQ M-V) | Klasse 6 (Kap. 3.2) |
| Sek. I | „Rahmenplan für den Sekundarbereich I – Gymnasium / Gesamtschule – Physik“ (`MV_Physik_Gym_7-10_2022.pdf`) | 2022 – Erprobungsfassung –, Stand Juli 2022 | Ministerium für Bildung und Kindertagesförderung M-V, IQ M-V | Klassen 7–10 (Kap. 3.2) |
| Oberstufe | „Rahmenplan für die Qualifikationsphase der gymnasialen Oberstufe – Physik“ (`MV_Physik_Oberstufe_Erprobung_2022.pdf`) | 2022 – Erprobungsfassung –, Stand Juli 2022 | Ministerium für Bildung und Kindertagesförderung M-V, IQ M-V | Qualifikationsphase 11/12 (Kap. 3.2) |

- Nach Vorgabe der Projektleitung gelten für Physik die Erprobungsfassungen 2022.
- Seitenangaben beziehen sich auf die gedruckten Seitenzahlen der Rahmenpläne.
- `sourceUrl`: Die Rahmenpläne enthalten keinen Link zu ihrer eigenen Datei (nur `www.bildung-mv.de` im Impressum). Eingetragen ist deshalb die Startseite des Bildungsservers (`https://www.bildung-mv.de/`).
- Die Rahmenplan-Dateien liegen nicht im Repository.

# Teil A – Überblick

| Merkmal | Angabe |
|---|---|
| Bundesland | Mecklenburg-Vorpommern |
| Schulart | Gymnasium (Klasse 6: schulartunabhängige Orientierungsstufe) |
| Fach | Physik |
| Name des Lehrplans | Rahmenplan Orientierungsstufe, Klasse 6 – Physik; Rahmenplan für den Sekundarbereich I – Gymnasium / Gesamtschule – Physik; Rahmenplan für die Qualifikationsphase der gymnasialen Oberstufe – Physik |
| Jahr/Stand | 2022, Erprobungsfassung, Stand Juli 2022 (alle drei Pläne) |
| gültig für | Klasse 6, Klassen 7–10 (10 = Einführungsphase), Qualifikationsphase 11/12 |
| G8/G9 | G8 (Abitur nach Jahrgangsstufe 12) |
| Niveaus/Wahl | Qualifikationsphase mit Grundkurs und Leistungskurs (Stundenangaben „GK/LK“) |
| Struktur | Klasse → Themen (Leitidee – Thema) mit verbindlichen Inhalten; Qualifikationsphase → Themenbereiche → Themen; keine Nummern im Rahmenplan |

| Jahrgangsstufe (Lehrplan) | JSON-Jahrgang | Lernbereiche | Unterbereiche | Unterbereiche mit Simulation | zugeordnete Simulationen |
|---|---|---|---|---|---|
| Klasse 6 | 6 | 5 | – | 3 von 5 (Blätter) | 6 |
| Klasse 7 | 7 | 5 | – | 5 von 5 (Blätter) | 8 |
| Klasse 8 | 8 | 5 | – | 4 von 5 (Blätter) | 12 |
| Klasse 9 | 9 | 4 | – | 4 von 4 (Blätter) | 6 |
| Klasse 10 (Einführungsphase) | 10 | 4 | – | 4 von 4 (Blätter) | 10 |
| Qualifikationsphase (Jahrgangsstufen 11/12) | 11, 12 | 5 | 9 | 11 von 11 (Blätter) | 25 |

Insgesamt verwendet: **55 von 59** fertigen Physik-Simulationen.

Nicht zugeordnet (4, stehen mit Grund in `NOT_IN_CURRICULUM` in `tests/curriculum.test.ts`):

- `zeitdilatation`: Spezielle Relativitätstheorie kommt in den Rahmenplänen nicht vor.
- `hr-diagramm`: Astronomie ist in M-V nicht Teil des Physik-Rahmenplans (nur Querverweise „[Astronomie]“); Sterne und HR-Diagramm kommen nicht vor.
- `hubble`: Kosmologie und Rotverschiebung kommen in den Physik-Rahmenplänen nicht vor (nur Querverweise auf Astronomie).
- `diode-transistor`: Halbleiterbauelemente wie Diode und Transistor kommen nicht vor; Klasse 8 nennt nur LED und Solarzelle bei der Lichterzeugung.

Erweiterte Klassenstufen (in `src/curriculum/physik.ts`):

| Simulation | bisher | neu | Lernbereich | Fundstelle |
|---|---|---|---|---|
| `magnete` | 5–7 | 5–9 | Klasse 9: 1 Wechselwirkung – Magnetismus | „Rahmenplan für den Sekundarbereich I – Gymnasium / Gesamtschule – Physik“ (2022, Erprobungsfassung), S. 33 |

# Teil B – Lehrplan im Detail

## Klasse 6

*EN: Grade 6*

Jahrgangsstufe(n) im JSON: 6 (Quelle: „Rahmenplan Orientierungsstufe, Klasse 6 – Physik“ (2022, Erprobungsfassung), Kap. 3.2, S. 13–18)

> Klasse 6 der schulartunabhängigen Orientierungsstufe (Rahmenplan Physik, Erprobungsfassung 2022); Physik beginnt in Klasse 6. Der Rahmenplan nennt Themen ohne Nummern, die Nummern sind von uns vergeben.

### 1 Materie – Körper und Teilchen

*EN: Matter – bodies and particles* · S. 13

- Kurz (DE): Körper bestehen aus Stoffen und Teilchen; die Aggregatzustände mit dem Teilchenmodell erklären. Volumen und Masse als Größen messen.
- Kurz (EN): Bodies are made of substances and particles; explaining the states of matter with the particle model. Measuring volume and mass as quantities.
- Simulationen: `teilchenmodell`

### 2 Bewegungen – Geradlinige, gleichförmige Bewegung

*EN: Motion – uniform linear motion* · S. 15

- Kurz (DE): Bewegungen nach Bahnform und Bewegungsart einteilen; Weg und Zeit bei einer gleichförmigen Bewegung messen.
- Kurz (EN): Classifying motion by path and type; measuring distance and time for uniform motion.
- Simulationen: – (Lücke, siehe Teil D)

### 3 Wechselwirkung – Licht

*EN: Interaction – light* · S. 16

- Kurz (DE): Lichtquellen, geradlinige Ausbreitung und Spektrum des Lichts; Kern- und Teilschatten, Mond- und Sonnenfinsternis, Reflexionsgesetz und Lochkamera.
- Kurz (EN): Light sources, straight-line propagation and the spectrum of light; umbra and penumbra, lunar and solar eclipses, law of reflection and pinhole camera.
- Simulationen: `licht-schatten`, `reflexion`, `farben`

### 4 System – Stromkreise und Schaltungen

*EN: System – circuits* · S. 17

- Kurz (DE): Einfacher Stromkreis mit Schaltzeichen und Schaltplan, Leiter und Isolatoren; Wärme-, Licht-, chemische und magnetische Wirkung des Stroms und seine Gefahren.
- Kurz (EN): Simple circuit with symbols and circuit diagram, conductors and insulators; heating, lighting, chemical and magnetic effects of current and its dangers.
- Simulationen: `einfacher-stromkreis`, `stromwirkungen`

### 5 Energie – Temperatur und Temperaturveränderungen

*EN: Energy – temperature and temperature changes* · S. 18

- Kurz (DE): Temperatur messen, Celsiusskala und Flüssigkeitsthermometer; Temperaturverläufe beim Erwärmen und Abkühlen sowie Temperaturveränderungen auf der Erde.
- Kurz (EN): Measuring temperature, the Celsius scale and liquid thermometers; temperature curves during heating and cooling and temperature changes on Earth.
- Simulationen: – (Lücke, siehe Teil D)

## Klasse 7

*EN: Grade 7*

Jahrgangsstufe(n) im JSON: 7 (Quelle: „Rahmenplan für den Sekundarbereich I – Gymnasium / Gesamtschule – Physik“ (2022, Erprobungsfassung), Kap. 3.2, S. 17–24)

> Rahmenplan Sekundarbereich I Gymnasium/Gesamtschule (Erprobungsfassung 2022). Der Rahmenplan nennt Themen ohne Nummern, die Nummern sind von uns vergeben.

### 1 Materie – Dichte

*EN: Matter – density* · S. 17

- Kurz (DE): Dichte als Größe bestimmen und damit Sinken, Schweben und Schwimmen von Körpern erklären.
- Kurz (EN): Determining density as a quantity and using it to explain sinking, hovering and floating.
- Simulationen: `dichte-auftrieb`

### 2 Wechselwirkung – Kräfte

*EN: Interaction – forces* · S. 19

- Kurz (DE): Kraftarten, Wechselwirkungsprinzip und Zusammensetzen von Kräften, Gewichtskraft, Hookesches Gesetz und Reibung; Auflage-, Schwere- und Luftdruck.
- Kurz (EN): Types of force, the interaction principle and combining forces, weight, Hooke’s law and friction; contact, hydrostatic and air pressure.
- Simulationen: `hookesches-gesetz`, `newtonsche-gesetze`, `druck`

### 3 Kontext – Physik auf der Baustelle

*EN: Context – physics on the building site* · S. 21

- Kurz (DE): Dichte von Baustoffen, Hebel an Kränen und geneigte Ebenen an einer Baustelle untersuchen.
- Kurz (EN): Investigating the density of building materials, levers on cranes and inclined planes on a building site.
- Simulationen: `dichte-auftrieb`, `hebelgesetz`

### 4 Energie – Arbeit, Leistung, Wirkungsgrad

*EN: Energy – work, power, efficiency* · S. 22

- Kurz (DE): Mechanische Arbeit und Leistung, Energieformen und Energieerhaltung, Wirkungsgrad und Energieumwandlung im Kraftwerk.
- Kurz (EN): Mechanical work and power, forms of energy and conservation of energy, efficiency and energy conversion in a power station.
- Simulationen: `energieerhaltung`, `leistung`, `energieversorgung`

### 5 Wechselwirkung – Kraftumformende Einrichtungen

*EN: Interaction – force-converting devices* · S. 24

- Kurz (DE): Goldene Regel der Mechanik an geneigter Ebene, ein- und zweiseitigem Hebel, Rollen und Flaschenzug (eigenes Thema oder integrativ).
- Kurz (EN): The golden rule of mechanics for inclined planes, one- and two-sided levers, pulleys and block and tackle (separate topic or integrated).
- Simulationen: `hebelgesetz`

## Klasse 8

*EN: Grade 8*

Jahrgangsstufe(n) im JSON: 8 (Quelle: „Rahmenplan für den Sekundarbereich I – Gymnasium / Gesamtschule – Physik“ (2022, Erprobungsfassung), Kap. 3.2, S. 25–32)

> Rahmenplan Sekundarbereich I Gymnasium/Gesamtschule (Erprobungsfassung 2022). Der Rahmenplan nennt Themen ohne Nummern, die Nummern sind von uns vergeben.

### 1 Wechselwirkung – Licht

*EN: Interaction – light* · S. 25

- Kurz (DE): Spektrum, Farbwahrnehmung und Farbmischung, Brechung und Dispersion, Linsen und Auge; Lichterzeugung mit LED, Solarzelle und Laser.
- Kurz (EN): Spectrum, colour perception and colour mixing, refraction and dispersion, lenses and the eye; producing light with LEDs, solar cells and lasers.
- Simulationen: `farben`, `brechung`, `linsen`

### 2 Materie – Elektrische Ladung

*EN: Matter – electric charge* · S. 27

- Kurz (DE): Elektrische Ladung und Kraft zwischen Ladungen, Aufbau des Atoms, Wirkungen und Gefahren des elektrischen Stroms.
- Kurz (EN): Electric charge and the force between charges, structure of the atom, effects and dangers of electric current.
- Simulationen: `ladungen-coulomb`, `stromwirkungen`

### 3 Kontext – Warum fließt Strom durch Kabel?

*EN: Context – why does current flow through cables?* · S. 28

- Kurz (DE): Am Beispiel von Kabeln klären, was beim Stromfluss in Leitern passiert.
- Kurz (EN): Using cables as an example to clarify what happens when current flows in conductors.
- Simulationen: – (Lücke, siehe Teil D)

### 4 System – Stromkreise

*EN: System – electric circuits* · S. 29

- Kurz (DE): Stromstärke und Spannung messen, Reihen- und Parallelschaltung, Ohmsches Gesetz, Widerstand und Kennlinien, elektrische Leistung und Energie.
- Kurz (EN): Measuring current and voltage, series and parallel circuits, Ohm’s law, resistance and characteristic curves, electric power and energy.
- Simulationen: `einfacher-stromkreis`, `reihe-parallel`, `ohmsches-gesetz`

### 5 Energie – Temperatur und Wärme

*EN: Energy – temperature and heat* · S. 31

- Kurz (DE): Absolute Temperatur, Ausdehnung fester Körper, Flüssigkeiten und Gase, Anomalie des Wassers; Grundgleichung der Wärmelehre, Wärmeübertragung, Aggregatzustandsänderungen, Wärmepumpe und Verbrennungsmotor.
- Kurz (EN): Absolute temperature, expansion of solids, liquids and gases, the anomaly of water; the basic equation of heat, heat transfer, changes of state, heat pump and combustion engine.
- Simulationen: `waermeausdehnung`, `waermetransport`, `teilchenmodell`, `gasgesetze`
- Unsicher: `gasgesetze`: Der Rahmenplan verlangt nur die Volumenänderung von Gasen beim Erwärmen, keine Gasgesetze. Entwurf, bitte am Lehrplan prüfen.

## Klasse 9

*EN: Grade 9*

Jahrgangsstufe(n) im JSON: 9 (Quelle: „Rahmenplan für den Sekundarbereich I – Gymnasium / Gesamtschule – Physik“ (2022, Erprobungsfassung), Kap. 3.2, S. 33–38)

> Rahmenplan Sekundarbereich I Gymnasium/Gesamtschule (Erprobungsfassung 2022). Der Rahmenplan nennt Themen ohne Nummern, die Nummern sind von uns vergeben.

### 1 Wechselwirkung – Magnetismus

*EN: Interaction – magnetism* · S. 33

- Kurz (DE): Dauermagnete, Modell der Elementarmagnete und Feldlinien; Magnetfeld stromdurchflossener Leiter und Spulen, Lorentzkraft qualitativ.
- Kurz (EN): Permanent magnets, the model of elementary magnets and field lines; magnetic field of current-carrying wires and coils, Lorentz force qualitatively.
- Simulationen: `magnete`, `magnetfeld-spule`

### 2 Energie – Gleichstrommotor und Induktion

*EN: Energy – DC motor and induction* · S. 35

- Kurz (DE): Aufbau und Funktion des Gleichstrommotors, elektromagnetische Induktion, Generator und Transformator.
- Kurz (EN): Structure and function of the DC motor, electromagnetic induction, generator and transformer.
- Simulationen: `induktion`, `energieversorgung`

### 3 Bewegungen – Geradlinige, gleichförmige Bewegung

*EN: Motion – uniform linear motion* · S. 36

- Kurz (DE): Gleichförmige Bewegung mit Weg-Zeit- und Geschwindigkeit-Zeit-Diagrammen beschreiben und auswerten.
- Kurz (EN): Describing and analysing uniform motion with distance–time and velocity–time graphs.
- Simulationen: `bewegungsdiagramme`

### 4 Kontext – Mit dem E-Bike unterwegs

*EN: Context – out and about on an e-bike* · S. 37

- Kurz (DE): Bewegung, Energie und Leistung am Beispiel eines E-Bikes verknüpfen.
- Kurz (EN): Linking motion, energy and power using the example of an e-bike.
- Simulationen: `leistung`

## Klasse 10 (Einführungsphase)

*EN: Grade 10 (introductory phase)*

Jahrgangsstufe(n) im JSON: 10 (Quelle: „Rahmenplan für den Sekundarbereich I – Gymnasium / Gesamtschule – Physik“ (2022, Erprobungsfassung), Kap. 3.2, S. 39–44)

> Klasse 10 ist die Einführungsphase der gymnasialen Oberstufe; ihre Inhalte stehen im Rahmenplan Sekundarbereich I (Erprobungsfassung 2022) und sind hier normal bei 10 eingetragen. Der Rahmenplan nennt Themen ohne Nummern, die Nummern sind von uns vergeben.

### 1 Bewegungen – Gleichmäßig beschleunigte Bewegung

*EN: Motion – uniformly accelerated motion* · S. 39

- Kurz (DE): Gleichmäßig beschleunigte Bewegung mit Gleichungen und Diagrammen; freier Fall, senkrechter und waagerechter Wurf, der schräge Wurf als Vorschlag zur Vertiefung.
- Kurz (EN): Uniformly accelerated motion with equations and graphs; free fall, vertical and horizontal projection, oblique projection as a suggested extension.
- Simulationen: `bewegungsdiagramme`, `freier-fall`, `schiefer-wurf`
- Unsicher: `schiefer-wurf`: Der schräge Wurf steht nur als Vorschlag zur inhaltlichen Vertiefung. Entwurf, bitte am Lehrplan prüfen.

### 2 Wechselwirkung – Dynamik

*EN: Interaction – dynamics* · S. 41

- Kurz (DE): Newtonsche Gesetze, Addition und Zerlegung von Kräften, Reibung und geneigte Ebene.
- Kurz (EN): Newton’s laws, adding and resolving forces, friction and the inclined plane.
- Simulationen: `newtonsche-gesetze`, `kraefteaddition`, `schiefe-ebene`

### 3 Wechselwirkung – Gravitationsfeld und Kreisbewegung

*EN: Interaction – gravitational field and circular motion* · S. 42

- Kurz (DE): Gravitationsgesetz und Gravitationsfeld, gleichförmige Kreisbewegung mit Radialbeschleunigung; Satellitenbahnen und kosmische Geschwindigkeiten.
- Kurz (EN): Law of gravitation and gravitational field, uniform circular motion with centripetal acceleration; satellite orbits and cosmic velocities.
- Simulationen: `kreisbewegung`, `planetenbahnen`

### 4 Materie – Kernphysik

*EN: Matter – nuclear physics* · S. 43

- Kurz (DE): Atomkern und Isotope, Strahlungsarten, radioaktiver Zerfall mit Zerfallsgesetz und Halbwertszeit, Kernspaltung und Kernfusion, Strahlenschutz.
- Kurz (EN): Nucleus and isotopes, types of radiation, radioactive decay with the decay law and half-life, nuclear fission and fusion, radiation protection.
- Simulationen: `radioaktiver-zerfall`, `kernspaltung`

## Qualifikationsphase (Jahrgangsstufen 11/12)

*EN: Qualification phase (grades 11/12)*

Jahrgangsstufe(n) im JSON: 11, 12 (Quelle: „Rahmenplan für die Qualifikationsphase der gymnasialen Oberstufe – Physik“ (2022, Erprobungsfassung), Kap. 3.2, S. 17–35)

> Qualifikationsphase der gymnasialen Oberstufe (Rahmenplan Erprobungsfassung 2022), wie eine Doppeljahrgangsstufe bei 11 und 12 eingetragen. Grundkurs und Leistungskurs; Inhalte nur für den Leistungskurs sind in den Kurzbeschreibungen genannt. Themenbereiche und Themen ohne Nummern im Rahmenplan, die Nummern sind von uns vergeben.

### 1 System – Erhaltungssätze

*EN: System – conservation laws* · S. 17

- Kurz (DE): Energieformen und Energieerhaltung, Impuls und Impulserhaltung, elastische und unelastische Stöße.
- Kurz (EN): Forms of energy and conservation of energy, momentum and conservation of momentum, elastic and inelastic collisions.
- Simulationen: `energieerhaltung` (nur Jgst. 11), `stoesse` (nur Jgst. 11)

### 2 Elektrische und magnetische Felder

*EN: Electric and magnetic fields* · S. 19

- Kurz (DE): Elektrische Felder und Kondensator, magnetische Felder und Induktion, Bewegung geladener Teilchen in Feldern.
- Kurz (EN): Electric fields and capacitors, magnetic fields and induction, motion of charged particles in fields.
- Unterbereiche: 2.1 Elektrische Felder, 2.2 Kondensator, 2.3 Magnetische Felder und Induktion, 2.4 Bewegung geladener Teilchen in Feldern

#### 2.1 Elektrische Felder

*EN: Electric fields* · S. 19

- Kurz (DE): Ladung, Coulombsches Gesetz, elektrische Feldstärke und Feldlinienbilder.
- Kurz (EN): Charge, Coulomb’s law, electric field strength and field line patterns.
- Simulationen: `ladungen-coulomb`, `feldlinien`

#### 2.2 Kondensator

*EN: Capacitor* · S. 21

- Kurz (DE): Kapazität, im Kondensator gespeicherte Energie, Auf- und Entladen.
- Kurz (EN): Capacitance, energy stored in a capacitor, charging and discharging.
- Simulationen: `kondensator`

#### 2.3 Magnetische Felder und Induktion

*EN: Magnetic fields and induction* · S. 23

- Kurz (DE): Lorentzkraft, magnetische Flussdichte, Feld einer Spule, Induktionsgesetz und Lenzsche Regel; im Leistungskurs zusätzlich Selbstinduktion.
- Kurz (EN): Lorentz force, magnetic flux density, field of a coil, law of induction and Lenz’s law; self-induction in the advanced course.
- Simulationen: `lorentzkraft`, `magnetfeld-spule`, `induktion`

#### 2.4 Bewegung geladener Teilchen in Feldern

*EN: Motion of charged particles in fields* · S. 25

- Kurz (DE): Geladene Teilchen in Längs- und Querfeldern, spezifische Ladung des Elektrons; im Leistungskurs zusätzlich Hall-Effekt, Millikan-Versuch, Massenspektrograph und Zyklotron.
- Kurz (EN): Charged particles in longitudinal and transverse fields, specific charge of the electron; Hall effect, Millikan experiment, mass spectrograph and cyclotron in the advanced course.
- Simulationen: `teilchen-felder`, `lorentzkraft`

### 3 Schwingungen und Wellen

*EN: Oscillations and waves* · S. 26

- Kurz (DE): Mechanische und elektromagnetische Schwingungen und Wellen sowie Phänomene bei ihrer Ausbreitung.
- Kurz (EN): Mechanical and electromagnetic oscillations and waves and phenomena of their propagation.
- Unterbereiche: 3.1 Mechanische und elektromagnetische Schwingungen, 3.2 Mechanische und elektromagnetische Wellen, 3.3 Phänomene bei der Ausbreitung von Wellen

#### 3.1 Mechanische und elektromagnetische Schwingungen

*EN: Mechanical and electromagnetic oscillations* · S. 26

- Kurz (DE): Federschwinger und elektromagnetischer Schwingkreis, Dämpfung und Resonanz bei erzwungenen Schwingungen; im Leistungskurs zusätzlich Fadenpendel und Thomsonsche Gleichung.
- Kurz (EN): Spring oscillator and electromagnetic resonant circuit, damping and resonance in forced oscillations; simple pendulum and Thomson’s equation in the advanced course.
- Simulationen: `federpendel`, `fadenpendel`, `schwingkreis`, `resonanz`

#### 3.2 Mechanische und elektromagnetische Wellen

*EN: Mechanical and electromagnetic waves* · S. 28

- Kurz (DE): Kenngrößen von Wellen und c = λ·f, Längs- und Querwellen, Schallwellen, lineare Polarisation und elektromagnetisches Spektrum; der Dopplereffekt als Vorschlag zur Vertiefung.
- Kurz (EN): Wave quantities and c = λ·f, longitudinal and transverse waves, sound waves, linear polarisation and the electromagnetic spectrum; the Doppler effect as a suggested extension.
- Simulationen: `wellen-ausbreitung`, `schall` (nur Jgst. 11), `polarisation`, `em-spektrum`, `doppler-effekt`
- Unsicher: `doppler-effekt`: Der Dopplereffekt steht nur als Vorschlag zur inhaltlichen Vertiefung. Entwurf, bitte am Lehrplan prüfen.

#### 3.3 Phänomene bei der Ausbreitung von Wellen

*EN: Phenomena of wave propagation* · S. 30

- Kurz (DE): Reflexion, Brechung, Beugung und Interferenz, Doppelspalt und Gitter, stehende Wellen; im Leistungskurs zusätzlich der Einzelspalt.
- Kurz (EN): Reflection, refraction, diffraction and interference, double slit and grating, standing waves; single slit in the advanced course.
- Simulationen: `interferenz`, `doppelspalt`, `stehende-wellen`

### 4 Quantenphysik und Materie

*EN: Quantum physics and matter* · S. 32

- Kurz (DE): Quantenobjekte wie Photon und Elektron sowie Vorstellungen vom Atom.
- Kurz (EN): Quantum objects such as photons and electrons and models of the atom.
- Unterbereiche: 4.1 Quantenobjekte, 4.2 Atomvorstellungen

#### 4.1 Quantenobjekte

*EN: Quantum objects* · S. 32

- Kurz (DE): Photoeffekt und Plancksches Wirkungsquantum, Welle-Teilchen-Verhalten, de-Broglie-Wellenlänge und Elektronenbeugungsröhre.
- Kurz (EN): Photoelectric effect and Planck’s constant, wave–particle behaviour, de Broglie wavelength and the electron diffraction tube.
- Simulationen: `photoeffekt` (nur Jgst. 12), `elektronenbeugung` (nur Jgst. 12)

#### 4.2 Atomvorstellungen

*EN: Models of the atom* · S. 34

- Kurz (DE): Energieniveaus und Linienspektren, Orbitale; im Leistungskurs zusätzlich Franck-Hertz-Versuch, Röntgenstrahlung, Potentialtopf und Laser.
- Kurz (EN): Energy levels and line spectra, orbitals; Franck–Hertz experiment, X-rays, potential well and laser in the advanced course.
- Simulationen: `linienspektren`

### 5 Physikalisches Praktikum

*EN: Physics practical* · S. 35

- Kurz (DE): Experimente selbstständig planen, durchführen und auswerten, einschließlich Messunsicherheiten (eigener Block oder integrativ).
- Kurz (EN): Planning, carrying out and evaluating experiments independently, including measurement uncertainty (separate block or integrated).
- Simulationen: `messunsicherheit`

# Teil C – JSON

Die Datei `docs/lehrplaene/mecklenburg-vorpommern-gymnasium-physik.json` enthält dieselben Daten wie `src/curriculum/lehrplaene/mecklenburg-vorpommern-gymnasium-physik.ts` (je Jahrgangsstufe die vollständigen Lernbereiche, Simulationen nur, wenn die Jahrgangsstufe in ihre Klassenstufen fällt).

# Teil D – Lücken und Vorschläge

## D.1 Lernbereiche ohne Simulation

- Klasse 6: 2 Bewegungen – Geradlinige, gleichförmige Bewegung; 5 Energie – Temperatur und Temperaturveränderungen
- Klasse 8: 3 Kontext – Warum fließt Strom durch Kabel?

## D.2 Hinweise

- Klasse 6, 2 Bewegungen: `bewegungsdiagramme` beginnt erst bei Klasse 7; die gleichförmige Bewegung kommt in Klasse 9 erneut vor und ist dort zugeordnet.
- Klasse 6, 5 Temperatur: Eine Simulation zum Thermometer und zu Temperaturverläufen fehlt.
- Klasse 8, 3 Kontext Kabel: Eine Simulation zum Ladungstransport im Leiter (Elektronenmodell) fehlt.
- Wünsche: Thermometer/Celsiusskala, Elektronenleitung im Draht, Wärmepumpe/Verbrennungsmotor, Massenspektrograph/Zyklotron (LK).

# Teil E – Annahmen und unsichere Stellen

- Die Rahmenpläne gliedern jede Klasse in Themen der Form „Leitidee – Thema“ mit einer Stundenangabe. Diese Themen sind die Lernbereiche; die Nummern sind von uns vergeben. Die Zwischenüberschriften der verbindlichen Inhalte sind in den Kurzbeschreibungen zusammengefasst und nicht als Unterbereiche angelegt.
- Die jahrgangsübergreifenden, integrativ zu unterrichtenden Themen „Physik als Naturwissenschaft“, „Modelle in der Physik“ und „Physikalische Größen“ (Sek. I und Oberstufe, S. 15–16) sind nicht als Lernbereiche aufgenommen.
- Klasse 10 ist laut Rahmenplan die Einführungsphase der gymnasialen Oberstufe; ihre Inhalte stehen im Rahmenplan Sekundarbereich I und sind normal bei 10 eingetragen.
- Qualifikationsphase: wie eine Doppeljahrgangsstufe bei 11 und 12 gleich eingetragen. Die Themenbereiche sind die Lernbereiche, die Themen die Unterbereiche. „System – Erhaltungssätze“ und „Physikalisches Praktikum“ haben keine Unterthemen. Stundenangaben „GK/LK“; reine LK-Inhalte stehen in den Kurzbeschreibungen.
- Simulationen, deren Thema nur als „Vorschlag zur inhaltlichen Vertiefung“ genannt ist (`schiefer-wurf`, `doppler-effekt`), sind zugeordnet und als unsicher markiert.
- Erweiterte Klassenstufe: `magnete` von 5–7 auf 5–9 (Dauermagnete und Feldlinien in Klasse 9).
- Die Pläne sind Erprobungsfassungen (2022); nach Vorgabe der Projektleitung werden sie als gültig behandelt.

## Unsichere Zuordnungen (Entwurf, bitte am Lehrplan prüfen)

- Klasse 8, 5 Energie – Temperatur und Wärme: `gasgesetze`: Der Rahmenplan verlangt nur die Volumenänderung von Gasen beim Erwärmen, keine Gasgesetze.
- Klasse 10 (Einführungsphase), 1 Bewegungen – Gleichmäßig beschleunigte Bewegung: `schiefer-wurf`: Der schräge Wurf steht nur als Vorschlag zur inhaltlichen Vertiefung.
- Qualifikationsphase (Jahrgangsstufen 11/12), 3.2 Mechanische und elektromagnetische Wellen: `doppler-effekt`: Der Dopplereffekt steht nur als Vorschlag zur inhaltlichen Vertiefung.
