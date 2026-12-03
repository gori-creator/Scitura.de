# Thüringen · Gymnasium · Physik – Lehrplan-Aufbereitung mit Simulationszuordnung

Aufbereitung der Thüringer Lehrpläne Physik und Astronomie (Klassenstufen 7–10) und Physik gymnasiale Oberstufe für die Länderansicht der Seite: Gliederung nach Klassenstufen und Lernbereichen, Kurzbeschreibungen in eigenen Worten, Zuordnung der fertigen Simulationen. Verbindlich ist der Originaltext.

## Quellen

| Teil | Datei (Titel) | Ausgabe/Stand | Herausgeber | verwendet für |
|---|---|---|---|---|
| Sek. I | „Lehrplan für das Gymnasium – Physik und Astronomie“ (`LP_Physik_und_Astronomie_GY_Erprobung_2026.pdf`) | 2026; Inkraftsetzung 2026/27 für Klassenstufe 7, 2027/28 für 8, 2028/29 für 9, 2029/30 für 10 | Thüringer Ministerium für Bildung, Wissenschaft und Kultur | Klassenstufen 7–10 (Kap. 2) |
| Oberstufe | „Lehrplan für das Gymnasium – Physik gymnasiale Oberstufe“ (`LP_Physik_Oberstufe_GY_Erprobung_2026.pdf`) | 2026; Inkraftsetzung 2026/27 für die Klassenstufen 11S, 11 und 12 | Thüringer Ministerium für Bildung, Wissenschaft und Kultur | Qualifikationsphase (Kap. 2.2) |
| Übergang | „Lehrplan für den Erwerb der allgemeinen Hochschulreife – Physik“ (`LP_Physik_GY_2012.pdf`) | 2012 | Thüringer Ministerium für Bildung, Wissenschaft und Kultur | nur für die Übergangshinweise |

- Seitenangaben beziehen sich auf die gedruckten Seitenzahlen der Lehrpläne 2026.
- `sourceUrl`: Die Lehrpläne enthalten keinen Link zu ihrer eigenen Datei. Eingetragen ist deshalb die Startseite des Thüringer Schulportals (`https://www.schulportal-thueringen.de/`).
- Die Dateinamen enthalten „Erprobung“, die Dokumente selbst nennen nur „Inkraftsetzung“. Nach Vorgabe der Projektleitung werden die Fassungen 2026 als gültig behandelt.
- Die Lehrplan-Dateien liegen nicht im Repository.

# Teil A – Überblick

| Merkmal | Angabe |
|---|---|
| Bundesland | Thüringen |
| Schulart | Gymnasium |
| Fach | Physik (Klasse 7–10: „Physik und Astronomie“) |
| Name des Lehrplans | Lehrplan für das Gymnasium – Physik und Astronomie; Lehrplan für das Gymnasium – Physik gymnasiale Oberstufe |
| Jahr/Stand | 2026 (Dateinamen „…_Erprobung_2026“, die Dokumente selbst sprechen von Inkraftsetzung) |
| gültig für | Klassenstufen 7–10 und gymnasiale Oberstufe (11S, 11, 12); schrittweise Inkraftsetzung 2026/27 bis 2029/30 |
| G8/G9 | G8 (Abitur nach Klasse 12) |
| Niveaus/Wahl | Qualifikationsphase mit grundlegendem (gA) und erhöhtem Anforderungsniveau (eA) |
| Struktur | Klassenstufen 7/8, 9, 10 → Lernbereiche 2.x.y mit Unterbereichen 2.x.y.z; Qualifikationsphase → Inhaltsbereiche 2.2.1–2.2.6 mit Zwischenüberschriften |

| Jahrgangsstufe (Lehrplan) | JSON-Jahrgang | Lernbereiche | Unterbereiche | Unterbereiche mit Simulation | zugeordnete Simulationen |
|---|---|---|---|---|---|
| Klassenstufen 7/8 | 7, 8 | 8 | 2 | 8 von 9 (Blätter) | 24 |
| Klassenstufe 9 | 9 | 3 | 5 | 6 von 6 (Blätter) | 11 |
| Klassenstufe 10 | 10 | 5 | 4 | 7 von 7 (Blätter) | 16 |
| Qualifikationsphase (Klassenstufen 11/12) | 11, 12 | 6 | 17 | 17 von 18 (Blätter) | 28 |

Insgesamt verwendet: **59 von 59** fertigen Physik-Simulationen.

Nicht zugeordnet (0, stehen mit Grund in `NOT_IN_CURRICULUM` in `tests/curriculum.test.ts`):

- keine

Erweiterte Klassenstufen (in `src/curriculum/physik.ts`):

| Simulation | bisher | neu | Lernbereich | Fundstelle |
|---|---|---|---|---|
| `schiefer-wurf` | 10–11 | 9–11 | 2.2.2.1 Bewegungen beschreiben (Klassenstufe 9) | „Lehrplan für das Gymnasium – Physik und Astronomie“ (2026), S. 34: waagerechter Wurf |
| `planetenbahnen` | 10–13 | 9–13 | 2.2.3 Sonnensystem II (Klassenstufe 9) | „Lehrplan für das Gymnasium – Physik und Astronomie“ (2026), S. 36: Gravitationsgesetz und keplersche Gesetze |
| `hubble` | 11–13 | 10–13 | 2.3.2.2 Das Universum (Klassenstufe 10) | „Lehrplan für das Gymnasium – Physik und Astronomie“ (2026), S. 39: Entstehung und Entwicklung des Universums |

# Teil B – Lehrplan im Detail

## Klassenstufen 7/8

*EN: Grades 7/8*

Jahrgangsstufe(n) im JSON: 7, 8 (Quelle: „Lehrplan für das Gymnasium – Physik und Astronomie“ (2026), Kap. 2.1, S. 19–30)

> Klassenstufen 7/8 (Doppelklassenstufe): Der Lehrplan beschreibt die Ziele am Ende von Klasse 8; die Lernbereiche stehen deshalb bei 7 und 8 gleich. Übergang: Klasse 7 lernt ab 2026/27 nach dem Lehrplan Physik und Astronomie 2026, Klasse 8 erst ab 2027/28; im Schuljahr 2026/27 gilt für Klasse 8 noch der Lehrplan Physik 2012.

### 2.1.1 Physik und Astronomie kennenlernen

*EN: Getting to know physics and astronomy* · S. 19

- Kurz (DE): Einstieg ins Fach: Phänomene beobachten und beschreiben, erste astronomische Beobachtungen, physikalische Größen messen und Experimente dokumentieren.
- Kurz (EN): Introduction to the subject: observing and describing phenomena, first astronomical observations, measuring physical quantities and documenting experiments.
- Unterbereiche: 2.1.1.1 Phänomene beobachten, beschreiben, 2.1.1.2 Experimentieren, Messen und Dokumentieren – physikalische Größen und Maßeinheiten

#### 2.1.1.1 Phänomene beobachten, beschreiben

*EN: Observing and describing phenomena* · S. 19

- Kurz (DE): Alltagsphänomene wie Wärmeausdehnung, Schall, Luftdruck, Magnete und Schatten beobachten und beschreiben; Gegenstand und Bedeutung der Astronomie, Orientierung am Himmel.
- Kurz (EN): Observing and describing everyday phenomena such as thermal expansion, sound, air pressure, magnets and shadows; what astronomy studies and why it matters, finding one’s way in the sky.
- Simulationen: `waermeausdehnung`, `schall`, `druck`, `magnete` (nur Jgst. 7), `licht-schatten` (nur Jgst. 7)

#### 2.1.1.2 Experimentieren, Messen und Dokumentieren – physikalische Größen und Maßeinheiten

*EN: Experimenting, measuring and documenting – physical quantities and units* · S. 21

- Kurz (DE): Masse, Volumen und Dichte, Weg, Zeit und Geschwindigkeit, Kraft mit Gewichts- und Reibungskraft, Federdehnung, Auflage- und Schweredruck, Auftrieb und Schwimmen; Messwerte sorgfältig erfassen.
- Kurz (EN): Mass, volume and density, distance, time and speed, force including weight and friction, stretching a spring, contact and hydrostatic pressure, buoyancy and floating; recording measurements carefully.
- Simulationen: `messunsicherheit`, `dichte-auftrieb`, `bewegungsdiagramme`, `hookesches-gesetz`, `druck`

### 2.1.2 Lichtausbreitung und Bildentstehung

*EN: Propagation of light and image formation* · S. 23

- Kurz (DE): Schatten, Reflexion, Brechung und Totalreflexion, Zerlegung von weißem Licht; Linsen, Brennweite und Bildkonstruktion, Kamera und Auge.
- Kurz (EN): Shadows, reflection, refraction and total internal reflection, splitting white light; lenses, focal length and ray diagrams, camera and eye.
- Simulationen: `licht-schatten` (nur Jgst. 7), `reflexion`, `brechung`, `farben`, `linsen`

### 2.1.3 Erde, Mond und Raumfahrt

*EN: Earth, Moon and spaceflight* · S. 24

- Kurz (DE): Jahreszeiten, Mondphasen sowie Sonnen- und Mondfinsternisse erklären; Bedingungen für Raumfahrt.
- Kurz (EN): Explaining the seasons, phases of the Moon and solar and lunar eclipses; conditions for spaceflight.
- Simulationen: `licht-schatten` (nur Jgst. 7)

### 2.1.4 Energie, Energieerhaltung und Energieentwertung

*EN: Energy, conservation of energy and energy degradation* · S. 25

- Kurz (DE): Arbeit, Leistung und Energie, Energieformen und Energieflussdiagramme, Energieerhaltung und Wirkungsgrad; erneuerbare und nicht erneuerbare Energiequellen.
- Kurz (EN): Work, power and energy, forms of energy and energy flow diagrams, conservation of energy and efficiency; renewable and non-renewable energy sources.
- Simulationen: `energieerhaltung`, `leistung`, `energieversorgung`

### 2.1.5 Sonnensystem I

*EN: Solar system I* · S. 26

- Kurz (DE): Weltbilder von der Antike bis heute, Entstehung und Aufbau des Sonnensystems, Planeten, Zwergplaneten und Kleinkörper einordnen.
- Kurz (EN): World views from antiquity to today, formation and structure of the solar system, classifying planets, dwarf planets and small bodies.
- Simulationen: – (Lücke, siehe Teil D)

### 2.1.6 Elektrizitätslehre

*EN: Electricity* · S. 27

- Kurz (DE): Elektrische Ladung und Kräfte zwischen Ladungen, Stromkreise, Wirkungen und Gefahren des Stroms, Stromstärke und Spannung in Reihen- und Parallelschaltung, Widerstand und ohmsches Gesetz.
- Kurz (EN): Electric charge and forces between charges, circuits, effects and dangers of current, current and voltage in series and parallel circuits, resistance and Ohm’s law.
- Simulationen: `ladungen-coulomb`, `stromwirkungen`, `einfacher-stromkreis`, `reihe-parallel`, `ohmsches-gesetz`

### 2.1.7 Wärmelehre

*EN: Heat* · S. 28

- Kurz (DE): Temperatur und Teilchenmodell, Wärme und spezifische Wärmekapazität, Wärmeausdehnung und Anomalie des Wassers, Arten der Wärmeübertragung, Aggregatzustände; Klimawandel und Wärmekraftmaschinen.
- Kurz (EN): Temperature and the particle model, heat and specific heat capacity, thermal expansion and the anomaly of water, kinds of heat transfer, states of matter; climate change and heat engines.
- Simulationen: `teilchenmodell`, `waermeausdehnung`, `waermetransport`

### 2.1.8 Magnetismus

*EN: Magnetism* · S. 30

- Kurz (DE): Dauermagnete und Modell der Elementarmagnete, Feldlinien von Magneten, stromdurchflossenen Leitern, Spulen und der Erde; Elektromagnet und Elektromotor.
- Kurz (EN): Permanent magnets and the model of elementary magnets, field lines of magnets, current-carrying wires, coils and the Earth; electromagnets and electric motors.
- Simulationen: `magnete` (nur Jgst. 7), `magnetfeld-spule` (nur Jgst. 8)

## Klassenstufe 9

*EN: Grade 9*

Jahrgangsstufe(n) im JSON: 9 (Quelle: „Lehrplan für das Gymnasium – Physik und Astronomie“ (2026), Kap. 2.2, S. 31–36)

> Übergang: Der Lehrplan Physik und Astronomie 2026 gilt für Klasse 9 ab dem Schuljahr 2028/29. Bis dahin lernt Klasse 9 nach dem Lehrplan Physik 2012.

### 2.2.1 Versorgung mit elektrischer Energie

*EN: Supply of electrical energy* · S. 31

- Kurz (DE): Wie elektrische Energie erzeugt, umgewandelt und im Alltag genutzt wird: Induktion, Halbleiter und Solarzellen, Kraftwerke und Energiekosten.
- Kurz (EN): How electrical energy is generated, converted and used in everyday life: induction, semiconductors and solar cells, power stations and energy costs.
- Unterbereiche: 2.2.1.1 Induktion, Generator und Transformator, 2.2.1.2 Halbleiter und Solarzelle, 2.2.1.3 Elektrische Energie und Leistung im Alltag

#### 2.2.1.1 Induktion, Generator und Transformator

*EN: Induction, generator and transformer* · S. 31

- Kurz (DE): Induktionsspannung durch Änderung des Magnetfelds, Aufbau und Wirkungsweise von Generator und Transformator.
- Kurz (EN): Induced voltage from a changing magnetic field, design and operation of generators and transformers.
- Simulationen: `induktion`

#### 2.2.1.2 Halbleiter und Solarzelle

*EN: Semiconductors and solar cells* · S. 32

- Kurz (DE): Leitungsvorgänge in Halbleitern, Diode und Solarzelle als Bauteile.
- Kurz (EN): Conduction in semiconductors, diodes and solar cells as components.
- Simulationen: `diode-transistor`

#### 2.2.1.3 Elektrische Energie und Leistung im Alltag

*EN: Electrical energy and power in everyday life* · S. 33

- Kurz (DE): Stromnetz und Kraftwerkstypen, elektrische Leistung P = U · I, Energiebedarf und Energiekosten im Haushalt.
- Kurz (EN): The power grid and types of power station, electrical power P = U · I, energy demand and energy costs at home.
- Simulationen: `energieversorgung`

### 2.2.2 Bewegungen und Kräfte

*EN: Motion and forces* · S. 34

- Kurz (DE): Bewegungen mit Diagrammen und Gleichungen beschreiben und Kräfte als ihre Ursache verstehen.
- Kurz (EN): Describing motion with graphs and equations and understanding forces as its cause.
- Unterbereiche: 2.2.2.1 Bewegungen beschreiben, 2.2.2.2 Kraft als Ursache für Bewegungen

#### 2.2.2.1 Bewegungen beschreiben

*EN: Describing motion* · S. 34

- Kurz (DE): Gleichförmige und gleichmäßig beschleunigte Bewegung, freier Fall, Kreisbewegung und waagerechter Wurf in Diagrammen und Gleichungen.
- Kurz (EN): Uniform and uniformly accelerated motion, free fall, circular motion and horizontal projection in graphs and equations.
- Simulationen: `bewegungsdiagramme`, `freier-fall`, `kreisbewegung`, `schiefer-wurf`
- Unsicher: `schiefer-wurf`: Der Lehrplan nennt nur den waagerechten Wurf; die Simulation enthält ihn als Sonderfall (Abwurfwinkel 0°). Entwurf, bitte am Lehrplan prüfen.

#### 2.2.2.2 Kraft als Ursache für Bewegungen

*EN: Force as the cause of motion* · S. 35

- Kurz (DE): Kraft als Vektor, Trägheit, Grundgesetz der Mechanik und Wechselwirkung, Kräfte zusammensetzen und zerlegen (geneigte Ebene), Radialkraft.
- Kurz (EN): Force as a vector, inertia, Newton’s second law and interaction, adding and resolving forces (inclined plane), centripetal force.
- Simulationen: `newtonsche-gesetze`, `kraefteaddition`, `schiefe-ebene`, `kreisbewegung`

### 2.2.3 Sonnensystem II

*EN: Solar system II* · S. 36

- Kurz (DE): Gravitationsgesetz und Wirkungen der Gravitation wie Gezeiten; Bewegung der Himmelskörper nach den keplerschen Gesetzen.
- Kurz (EN): The law of gravitation and its effects such as tides; motion of celestial bodies according to Kepler’s laws.
- Simulationen: `planetenbahnen`

## Klassenstufe 10

*EN: Grade 10*

Jahrgangsstufe(n) im JSON: 10 (Quelle: „Lehrplan für das Gymnasium – Physik und Astronomie“ (2026), Kap. 2.3, S. 37–43)

> Übergang: Der Lehrplan Physik und Astronomie 2026 gilt für Klasse 10 ab dem Schuljahr 2029/30; bis dahin gilt der Lehrplan Physik 2012. Astronomie (2.3.2) gehört zum Fach Physik und Astronomie.

### 2.3.1 Bedeutung von Radioaktivität

*EN: Significance of radioactivity* · S. 37

- Kurz (DE): Aufbau des Atoms und Isotope, Arten ionisierender Strahlung, Zerfallsgleichungen, Halbwertszeit und Aktivität, Strahlenschutz; Kernspaltung und Kernfusion qualitativ.
- Kurz (EN): Structure of the atom and isotopes, kinds of ionising radiation, decay equations, half-life and activity, radiation protection; nuclear fission and fusion qualitatively.
- Simulationen: `radioaktiver-zerfall`, `kernspaltung`

### 2.3.2 Objekte und Strukturen im Kosmos

*EN: Objects and structures in the cosmos* · S. 38

- Kurz (DE): Die Sonne als Stern, Entwicklung der Sterne und die großen Strukturen des Universums.
- Kurz (EN): The Sun as a star, the evolution of stars and the large-scale structures of the universe.
- Unterbereiche: 2.3.2.1 Die Sonne und andere Sterne, 2.3.2.2 Das Universum

#### 2.3.2.1 Die Sonne und andere Sterne

*EN: The Sun and other stars* · S. 38

- Kurz (DE): Aufbau der Sonne, Entstehung von Licht im Atom, Kernfusion als Energiequelle; Entfernungsbestimmung, Sternentstehung, Entwicklung und Endstadien je nach Masse, Sternfarbe und Temperatur.
- Kurz (EN): Structure of the Sun, how light is produced in the atom, nuclear fusion as the energy source; measuring distances, star formation, evolution and end stages depending on mass, star colour and temperature.
- Simulationen: `hr-diagramm`, `linienspektren`, `kernspaltung`

#### 2.3.2.2 Das Universum

*EN: The universe* · S. 39

- Kurz (DE): Entstehung und Entwicklung des Universums, Aufbau der Milchstraße und Einordnung des Sonnensystems in größere Strukturen.
- Kurz (EN): Origin and development of the universe, structure of the Milky Way and how the solar system fits into larger structures.
- Simulationen: `hubble`
- Unsicher: `hubble`: Der Lehrplan nennt „Entstehung und Entwicklung des Universums“, aber nicht ausdrücklich Rotverschiebung oder Hubble-Beziehung. Entwurf, bitte am Lehrplan prüfen.

### 2.3.3 Erhaltungssätze

*EN: Conservation laws* · S. 40

- Kurz (DE): Mechanische Arbeit und Goldene Regel der Mechanik, Energieerhaltung mit Lage- und Bewegungsenergie, Impuls als Erhaltungsgröße.
- Kurz (EN): Mechanical work and the golden rule of mechanics, conservation of energy with potential and kinetic energy, momentum as a conserved quantity.
- Simulationen: `hebelgesetz`, `energieerhaltung`, `leistung`, `stoesse`

### 2.3.4 Mechanische Schwingungen und Wellen

*EN: Mechanical oscillations and waves* · S. 41

- Kurz (DE): Schwingungen mit ihren Kenngrößen und Energieumwandlungen, gedämpft und ungedämpft; Wellen als Ausbreitung von Schwingungen, Schall und Töne.
- Kurz (EN): Oscillations with their characteristic quantities and energy conversions, damped and undamped; waves as spreading oscillations, sound and tones.
- Simulationen: `fadenpendel`, `federpendel`, `wellen-ausbreitung`, `schall`

### 2.3.5 Elektromagnetische Wellen in Natur und Technik

*EN: Electromagnetic waves in nature and technology* · S. 42

- Kurz (DE): Das elektromagnetische Spektrum und die Bedeutung der Strahlung für das Klima der Erde.
- Kurz (EN): The electromagnetic spectrum and the role of radiation in the Earth’s climate.
- Unterbereiche: 2.3.5.1 Elektromagnetisches Spektrum, 2.3.5.2 Strahlungshaushalt der Erde

#### 2.3.5.1 Elektromagnetisches Spektrum

*EN: Electromagnetic spectrum* · S. 42

- Kurz (DE): Licht als Welle, Farbe und Wellenlänge, Infrarot, Ultraviolett und weitere Bereiche im Spektrum einordnen und nachweisen.
- Kurz (EN): Light as a wave, colour and wavelength, placing infrared, ultraviolet and other ranges in the spectrum and detecting them.
- Simulationen: `em-spektrum`, `farben`

#### 2.3.5.2 Strahlungshaushalt der Erde

*EN: The Earth’s radiation budget* · S. 43

- Kurz (DE): Wechselwirkung von Strahlung mit Materie, Energiebilanz der Erde, natürlicher und vom Menschen verstärkter Treibhauseffekt.
- Kurz (EN): Interaction of radiation with matter, the Earth’s energy balance, the natural and the human-enhanced greenhouse effect.
- Simulationen: `waermetransport`
- Unsicher: `waermetransport`: zeigt Wärmestrahlung, aber keine Energiebilanz und keinen Treibhauseffekt. Entwurf, bitte am Lehrplan prüfen.

## Qualifikationsphase (Klassenstufen 11/12)

*EN: Qualification phase (grades 11/12)*

Jahrgangsstufe(n) im JSON: 11, 12 (Quelle: „Lehrplan für das Gymnasium – Physik gymnasiale Oberstufe“ (2026), Kap. 2.2, S. 20–44)

> Qualifikationsphase der gymnasialen Oberstufe, wie eine Doppelklassenstufe bei 11 und 12 eingetragen; gilt ab 2026/27. Grundlegendes (gA) und erhöhtes Anforderungsniveau (eA); Inhalte nur auf eA sind in den Kurzbeschreibungen genannt. Die Unterbereiche folgen den Zwischenüberschriften des Lehrplans, die Nummern in Klammern sind von uns vergeben. Die Einführungsphase für Klassenstufe 11S ist nicht abgebildet.

### 2.2.1 Inhaltsbereich: Elektrische und magnetische Felder

*EN: Content area: electric and magnetic fields* · S. 26

- Kurz (DE): Das Feldkonzept für elektrische und magnetische Wechselwirkungen, geladene Teilchen in Feldern und die elektromagnetische Induktion.
- Kurz (EN): The field concept for electric and magnetic interactions, charged particles in fields and electromagnetic induction.
- Unterbereiche: 2.2.1 (1) Elektrisches Feld, 2.2.1 (2) Magnetisches Feld, 2.2.1 (3) Vergleich von Feldern/Systematisierung, 2.2.1 (4) elektromagnetische Induktion

#### 2.2.1 (1) Elektrisches Feld

*EN: Electric field* · S. 26

- Kurz (DE): Ladung und Stromstärke, Feldlinienbilder und Feldstärke, Spannung und Energie im Feld, Kondensator mit Kapazität, Laden und Entladen, Millikan-Versuch, Teilchen im elektrischen Feld. Auf eA zusätzlich coulombsches Gesetz, Radialfeld und Potential.
- Kurz (EN): Charge and current, field line patterns and field strength, voltage and energy in the field, capacitors with capacitance, charging and discharging, Millikan’s experiment, particles in an electric field. At the higher level also Coulomb’s law, radial fields and potential.
- Simulationen: `ladungen-coulomb`, `feldlinien`, `kondensator`, `teilchen-felder`

#### 2.2.1 (2) Magnetisches Feld

*EN: Magnetic field* · S. 28

- Kurz (DE): Oersted-Versuch, Feldlinienbilder, magnetische Flussdichte und Spulenfeld, Lorentzkraft und Kreisbahnen geladener Teilchen, spezifische Ladung des Elektrons. Auf eA zusätzlich Hall-Effekt, Geschwindigkeitsfilter, Massenspektrograph und Zyklotron.
- Kurz (EN): Oersted’s experiment, field line patterns, magnetic flux density and the field of a coil, Lorentz force and circular paths of charged particles, specific charge of the electron. At the higher level also the Hall effect, velocity filter, mass spectrometer and cyclotron.
- Simulationen: `magnetfeld-spule`, `lorentzkraft`, `teilchen-felder`

#### 2.2.1 (3) Vergleich von Feldern/Systematisierung

*EN: Comparing fields/systematisation* · S. 29

- Kurz (DE): Elektrisches und magnetisches Feld nach Kriterien vergleichen; auf eA auch mit dem Gravitationsfeld zu einem allgemeinen Feldkonzept verbinden.
- Kurz (EN): Comparing electric and magnetic fields by criteria; at the higher level also linking them with the gravitational field into a general field concept.
- Simulationen: – (Lücke, siehe Teil D)

#### 2.2.1 (4) elektromagnetische Induktion

*EN: Electromagnetic induction* · S. 29

- Kurz (DE): Magnetischer Fluss und Induktionsgesetz, lenzsche Regel, Generator und Transformator, Selbstinduktion und Magnetfeld als Energiespeicher.
- Kurz (EN): Magnetic flux and Faraday’s law, Lenz’s law, generators and transformers, self-induction and the magnetic field as an energy store.
- Simulationen: `induktion`

### 2.2.2 Inhaltsbereich: Mechanische und elektromagnetische Schwingungen und Wellen

*EN: Content area: mechanical and electromagnetic oscillations and waves* · S. 31

- Kurz (DE): Harmonische Schwingungen in Mechanik und Schwingkreis, Ausbreitung und Eigenschaften mechanischer und elektromagnetischer Wellen und das Wellenmodell des Lichts.
- Kurz (EN): Harmonic oscillations in mechanics and in the LC circuit, propagation and properties of mechanical and electromagnetic waves and the wave model of light.
- Unterbereiche: 2.2.2 (1) Schwingungen: Mechanische Schwingungen, 2.2.2 (2) Schwingungen: Elektromagnetische Schwingungen, 2.2.2 (3) Eigenschaften und Ausbreitung von Wellen: Mechanische Wellen, 2.2.2 (4) Eigenschaften und Ausbreitung von Wellen: Elektromagnetische Wellen, 2.2.2 (5) Eigenschaften und Ausbreitung von Wellen: Wellenmodell des Lichts

#### 2.2.2 (1) Schwingungen: Mechanische Schwingungen

*EN: Oscillations: mechanical oscillations* · S. 31

- Kurz (DE): Harmonische Schwingung mit y(t), v(t) und a(t), Schwingungsdauer von Federschwinger und Fadenpendel, Energie, Dämpfung und Resonanz.
- Kurz (EN): Harmonic oscillation with y(t), v(t) and a(t), period of a spring oscillator and a pendulum, energy, damping and resonance.
- Simulationen: `fadenpendel`, `federpendel`, `resonanz`

#### 2.2.2 (2) Schwingungen: Elektromagnetische Schwingungen

*EN: Oscillations: electromagnetic oscillations* · S. 32

- Kurz (DE): Aufbau und Ablauf der Schwingung im Schwingkreis, Energieumwandlung und Anwendungen; auf eA Resonanz bei erzwungenen Schwingungen.
- Kurz (EN): Design and course of the oscillation in an LC circuit, energy conversion and applications; at the higher level resonance in forced oscillations.
- Simulationen: `schwingkreis`, `resonanz`

#### 2.2.2 (3) Eigenschaften und Ausbreitung von Wellen: Mechanische Wellen

*EN: Properties and propagation of waves: mechanical waves* · S. 33

- Kurz (DE): Quer- und Längswellen, c = λ · f, Reflexion, Brechung, Beugung und Interferenz, stehende Wellen; auf eA akustischer Dopplereffekt.
- Kurz (EN): Transverse and longitudinal waves, c = λ · f, reflection, refraction, diffraction and interference, standing waves; at the higher level the acoustic Doppler effect.
- Simulationen: `wellen-ausbreitung`, `schall` (nur Jgst. 11), `interferenz`, `stehende-wellen`, `doppler-effekt`

#### 2.2.2 (4) Eigenschaften und Ausbreitung von Wellen: Elektromagnetische Wellen

*EN: Properties and propagation of waves: electromagnetic waves* · S. 34

- Kurz (DE): Hertzscher Dipol als offener Schwingkreis, Eigenschaften elektromagnetischer Wellen in Analogie zu mechanischen, Frequenzbereiche im Überblick.
- Kurz (EN): The Hertzian dipole as an open oscillating circuit, properties of electromagnetic waves by analogy with mechanical ones, overview of frequency ranges.
- Simulationen: `em-spektrum`, `polarisation`

#### 2.2.2 (5) Eigenschaften und Ausbreitung von Wellen: Wellenmodell des Lichts

*EN: Properties and propagation of waves: wave model of light* · S. 34

- Kurz (DE): Licht als Welle, Spektrum, Beugung und Interferenz an Doppelspalt und Gitter, Polarisation und ihre Anwendungen; auf eA auch Einzelspalt und Interferometer.
- Kurz (EN): Light as a wave, spectrum, diffraction and interference at double slits and gratings, polarisation and its applications; at the higher level also single slits and interferometers.
- Simulationen: `doppelspalt`, `polarisation`, `em-spektrum`

### 2.2.3 Inhaltsbereich: Spezielle Relativitätstheorie

*EN: Content area: special relativity* · S. 36

- Kurz (DE): Grundideen und Folgen der speziellen Relativitätstheorie.
- Kurz (EN): Basic ideas and consequences of special relativity.
- Unterbereiche: 2.2.3 (1) Kinematische Grundlagen der speziellen Relativitätstheorie, 2.2.3 (2) Dynamik der speziellen Relativitätstheorie

#### 2.2.3 (1) Kinematische Grundlagen der speziellen Relativitätstheorie

*EN: Kinematic foundations of special relativity* · S. 36

- Kurz (DE): Michelson-Experiment und einsteinsche Postulate, Zeitdilatation und Längenkontraktion und Experimente, die sie belegen.
- Kurz (EN): The Michelson experiment and Einstein’s postulates, time dilation and length contraction and experiments that confirm them.
- Simulationen: `zeitdilatation`

#### 2.2.3 (2) Dynamik der speziellen Relativitätstheorie

*EN: Dynamics of special relativity* · S. 36

- Kurz (DE): Relativistische Masse, relativistischer Impuls, Masse-Energie-Beziehung und Energieerhaltung unter relativistischen Bedingungen.
- Kurz (EN): Relativistic mass, relativistic momentum, mass-energy equivalence and conservation of energy under relativistic conditions.
- Simulationen: `zeitdilatation`

### 2.2.4 Inhaltsbereich: Quantenphysik und Materie

*EN: Content area: quantum physics and matter* · S. 37

- Kurz (DE): Licht und Elektronen als Quantenobjekte, Atommodelle und Kernphysik.
- Kurz (EN): Light and electrons as quantum objects, atomic models and nuclear physics.
- Unterbereiche: 2.2.4 (1) Quantenobjekte, 2.2.4 (2) Atomvorstellungen: Physik der Atomhülle, 2.2.4 (3) Atomvorstellungen: Kernphysik

#### 2.2.4 (1) Quantenobjekte

*EN: Quantum objects* · S. 37

- Kurz (DE): Fotoeffekt und Photonen, Compton-Effekt, Materiewellen nach de Broglie und Elektronenbeugung, Wesenszüge der Quantenphysik an Einzelquanten. Auf eA zusätzlich Wellenfunktion, Quantenradierer und Verschränkung.
- Kurz (EN): The photoelectric effect and photons, the Compton effect, de Broglie matter waves and electron diffraction, key features of quantum physics with single quanta. At the higher level also the wave function, the quantum eraser and entanglement.
- Simulationen: `photoeffekt` (nur Jgst. 12), `elektronenbeugung` (nur Jgst. 12)

#### 2.2.4 (2) Atomvorstellungen: Physik der Atomhülle

*EN: Atomic models: physics of the electron shell* · S. 38

- Kurz (DE): Rutherfords Streuversuch, Linienspektrum und Energieniveaus des Wasserstoffatoms, bohrsches Modell, Röntgenstrahlung und Laser. Auf eA zusätzlich Orbitale und Potentialtopf.
- Kurz (EN): Rutherford’s scattering experiment, line spectrum and energy levels of hydrogen, Bohr’s model, X-rays and lasers. At the higher level also orbitals and the potential well.
- Simulationen: `linienspektren`

#### 2.2.4 (3) Atomvorstellungen: Kernphysik

*EN: Atomic models: nuclear physics* · S. 40

- Kurz (DE): Kernkräfte, Massendefekt und Bindungsenergie, Kernreaktionen, Zerfallsreihen, Zerfallsgesetz und Aktivität. Auf eA zusätzlich Kettenreaktion, Reaktor und C-14-Methode.
- Kurz (EN): Nuclear forces, mass defect and binding energy, nuclear reactions, decay series, the law of decay and activity. At the higher level also chain reactions, reactors and carbon-14 dating.
- Simulationen: `radioaktiver-zerfall`, `kernspaltung`

### 2.2.5 Inhaltsbereich: Thermodynamik

*EN: Content area: thermodynamics* · S. 42

- Kurz (DE): Zustände und Zustandsänderungen von Gasen und die Hauptsätze der Thermodynamik.
- Kurz (EN): States and changes of state of gases and the laws of thermodynamics.
- Unterbereiche: 2.2.5 (1) Grundlagen der Thermodynamik, 2.2.5 (2) Zustandsänderungen des idealen Gases, 2.2.5 (3) Hauptsätze der Thermodynamik

#### 2.2.5 (1) Grundlagen der Thermodynamik

*EN: Foundations of thermodynamics* · S. 42

- Kurz (DE): Zustand und Zustandsänderungen thermodynamischer Systeme beschreiben und mit dem Teilchenmodell deuten.
- Kurz (EN): Describing the state and changes of state of thermodynamic systems and interpreting them with the particle model.
- Simulationen: `gasgesetze`

#### 2.2.5 (2) Zustandsänderungen des idealen Gases

*EN: Changes of state of an ideal gas* · S. 42

- Kurz (DE): Modell ideales Gas, Zusammenhang von Druck, Volumen und Temperatur, isochore, isobare und isotherme Zustandsänderung, Diagramme.
- Kurz (EN): The ideal gas model, the relationship between pressure, volume and temperature, isochoric, isobaric and isothermal processes, graphs.
- Simulationen: `gasgesetze`

#### 2.2.5 (3) Hauptsätze der Thermodynamik

*EN: Laws of thermodynamics* · S. 42

- Kurz (DE): 1. Hauptsatz für Zustandsänderungen, Wärmekraftmaschinen und Wärmepumpen mit Energieflussdiagramm und Wirkungsgrad; auf eA Volumenarbeit und stirlingscher Kreisprozess.
- Kurz (EN): First law for changes of state, heat engines and heat pumps with energy flow diagrams and efficiency; at the higher level work done by volume change and the Stirling cycle.
- Simulationen: `energieversorgung`
- Unsicher: `energieversorgung`: zeigt Wirkungsgrade und Energieflussdiagramme von Kraftwerken, aber keine Kreisprozesse. Entwurf, bitte am Lehrplan prüfen.

### 2.2.6 Verbindliche Schwerpunkte für Schülerexperimente

*EN: Compulsory focal points for student experiments* · S. 44

- Kurz (DE): Pflichtexperimente zu Kondensator, Federschwinger, Fadenpendel und gedämpfter Schwingung, mit Blick auf Messunsicherheiten und digitale Messwerterfassung.
- Kurz (EN): Compulsory experiments on capacitors, spring oscillators, pendulums and damped oscillations, paying attention to measurement uncertainty and digital data logging.
- Simulationen: `kondensator`, `federpendel`, `fadenpendel`, `messunsicherheit`

# Teil C – JSON

Die Datei `docs/lehrplaene/thueringen-gymnasium-physik.json` enthält dieselben Daten wie `src/curriculum/lehrplaene/thueringen-gymnasium-physik.ts` (je Jahrgangsstufe die vollständigen Lernbereiche, Simulationen nur, wenn die Jahrgangsstufe in ihre Klassenstufen fällt).

# Teil D – Lücken und Vorschläge

## D.1 Lernbereiche ohne Simulation

- Klassenstufen 7/8: 2.1.5 Sonnensystem I
- Qualifikationsphase (Klassenstufen 11/12): 2.2.1 (3) Vergleich von Feldern/Systematisierung

## D.2 Simulationen, die fehlen könnten

- Klasse 7/8, 2.1.3 und 2.1.5: Mondphasen, Jahreszeiten und Aufbau des Sonnensystems (bisher nur Schatten und Finsternisse).
- Klasse 7/8, 2.1.7: Aggregatzustände im Temperatur-Wärme-Diagramm sind in `teilchenmodell` enthalten; Anomalie des Wassers fehlt.
- Klasse 10, 2.3.5.2: Strahlungshaushalt und Treibhauseffekt als eigene Simulation.
- Qualifikationsphase, 2.2.4: Compton-Effekt, Röntgenspektrum, Potentialtopf.
- Qualifikationsphase, 2.2.5: Kreisprozess im p-V-Diagramm (Stirling).

## D.3 Hinweise

- 2.2.1 (3) „Vergleich von Feldern/Systematisierung“ bleibt ohne Simulation.

# Teil E – Annahmen und unsichere Stellen

- **Fassung:** Verwendet werden die Lehrpläne 2026 (Vorgabe der Projektleitung). Die Dateinamen enthalten „Erprobung“, die Dokumente nennen nur die Inkraftsetzung.
- **Übergang:** 2026/27 lernen die Klassenstufen 8, 9 und 10 noch nach dem Lehrplan Physik 2012; Klasse 8 wechselt 2027/28, Klasse 9 2028/29, Klasse 10 2029/30. Ab 2029/30 gilt der Lehrplan Physik und Astronomie 2026 vollständig. Der Oberstufen-Lehrplan 2026 gilt ab 2026/27 für 11S, 11 und 12.
- **Physik und Astronomie:** Die Astronomie-Lernbereiche (2.1.3, 2.1.5, 2.2.3, 2.3.2) sind aufgenommen (Vorgabe der Projektleitung).
- **Doppelklassenstufe 7/8:** steht bei beiden Jahrgängen gleich (der Lehrplan beschreibt die Ziele am Ende von Klasse 8).
- **Oberstufe:** Die Qualifikationsphase steht wie eine Doppelklassenstufe bei 11 und 12. Die Einführungsphase für Klassenstufe 11S (Kap. 2.1, Schülerinnen und Schüler mit Realschulabschluss) ist nicht abgebildet, weil sie nicht zum Bildungsgang des Gymnasiums ab Klasse 5 gehört.
- **Nummern in der Oberstufe:** Die Inhaltsbereiche 2.2.1–2.2.6 sind nummeriert; ihre Zwischenüberschriften (z. B. „a) Elektrisches Feld“) nicht durchgehend. Die Unterbereiche heißen deshalb „2.2.1 (1)“ usw.; Zwischenüberschriften mit zwei Ebenen (z. B. „Schwingungen“ → „a) Mechanische Schwingungen“) sind zu einem Titel zusammengezogen.
- **Anforderungsniveaus:** gA und eA sind nicht getrennt; Inhalte nur auf eA stehen in den Kurzbeschreibungen.
- **Schülerexperimente (2.2.6):** als Lernbereich mit Simulationen eingetragen, weil die Pflichtexperimente konkrete Inhalte haben.

## Unsichere Zuordnungen (Entwurf, bitte am Lehrplan prüfen)

- Klassenstufe 9, 2.2.2.1 Bewegungen beschreiben: `schiefer-wurf`: Der Lehrplan nennt nur den waagerechten Wurf; die Simulation enthält ihn als Sonderfall (Abwurfwinkel 0°).
- Klassenstufe 10, 2.3.2.2 Das Universum: `hubble`: Der Lehrplan nennt „Entstehung und Entwicklung des Universums“, aber nicht ausdrücklich Rotverschiebung oder Hubble-Beziehung.
- Klassenstufe 10, 2.3.5.2 Strahlungshaushalt der Erde: `waermetransport`: zeigt Wärmestrahlung, aber keine Energiebilanz und keinen Treibhauseffekt.
- Qualifikationsphase (Klassenstufen 11/12), 2.2.5 (3) Hauptsätze der Thermodynamik: `energieversorgung`: zeigt Wirkungsgrade und Energieflussdiagramme von Kraftwerken, aber keine Kreisprozesse.
